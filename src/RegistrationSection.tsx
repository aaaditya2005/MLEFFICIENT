import { useEffect, useState } from "react";
import { receiptLimit, receiptTypes } from "../registrationSettings";
import { Clock3, QrCode, Rocket, UserRound } from "lucide-react";
import { formatLongDate, type RegistrationStatus } from "./siteConfig";

type RegistrationSectionProps = {
  edition: string;
  status: RegistrationStatus;
  sheetsConfigured: boolean;
  statusMessage: string;
  firstDayDate: Date;
  location: string;
  onRegister: () => void;
};

export default function RegistrationSection({
  edition,
  status,
  sheetsConfigured,
  statusMessage,
  firstDayDate,
  location,
  onRegister,
}: RegistrationSectionProps) {
  return (
    <section className="section reveal register-section" id="register">
      <div className="section-heading">
        <h2 className="doom-heading">Register for <em>ML Efficient {edition}</em></h2>
      </div>
      {status === "preview" || (sheetsConfigured && status === "open") ? (
        <RegistrationForm canSubmit={sheetsConfigured && status === "open"} />
      ) : status === "open" ? (
        <div className="registration-card open-card">
          <Rocket />
          <h3>Registrations Open</h3>
          <p>Secure your seat for ML Efficient {edition}.</p>
          <button className="primary" onClick={onRegister}>Complete Registration</button>
        </div>
      ) : (
        <div className="registration-card">
          <div className="registration-status-icon"><Clock3 /></div>
          <h3>Registrations Closed</h3>
          <p>{statusMessage}</p>
          <p>See you at the event on <b>{formatLongDate(firstDayDate)}</b> at {location}.</p>
        </div>
      )}
    </section>
  );
}

const fields = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email address", type: "email", autoComplete: "email" },
  { name: "whatsapp", label: "WhatsApp number", type: "tel", autoComplete: "tel" },
  { name: "branch", label: "Branch", type: "text", autoComplete: "off" },
  { name: "year", label: "Year of study", type: "text", autoComplete: "off" },
  { name: "rollNumber", label: "Roll number", type: "text", autoComplete: "off" },
  { name: "registrationNumber", label: "Registration number", type: "text", autoComplete: "off" },
];

const demoQr = true;
function RegistrationForm({ canSubmit }: { canSubmit: boolean }) {
  const [sending, setSending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [id] = useState(() => Array.from(crypto.getRandomValues(new Uint8Array(18)), byte => byte.toString(16).padStart(2, "0")).join(""));
  const [review, setReview] = useState<FormData | null>(null);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!receipt) return;
    const url = URL.createObjectURL(receipt);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [receipt]);

  async function submit() {
    if (!review || !receipt || !canSubmit || sending) return;
    setSending(true);
    setError("");
    try {
      const image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(receipt);
      });
      const payload = Object.fromEntries(fields.map(({ name }) => [name, review.get(name)]));
      const response = await fetch("/api/register", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, id, type: receipt.type, image }),
      });
      const result = await response.json();
      if (!response.ok || result.saved !== true) {
        setError(result.error || "Registration was not confirmed. Please retry.");
        return;
      }
      setSaved(true);
      setReview(null);
      setReceipt(null);
    } catch {
      setError("Registration was not confirmed. Check your connection and retry.");
    } finally {
      setSending(false);
    }
  }

  if (saved) return (
    <div className="registration-card" role="status">
      <h3>Registration received</h3>
      <p>Your details and receipt were submitted for review.</p>
    </div>
  );

  return (
    <form
      className="registration-card participant-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (review) return;
        setReview(new FormData(event.currentTarget));
      }}
    >
      <h3 aria-live="polite">
        <UserRound aria-hidden="true" />
        {review ? "Review your details" : "Participant details"}
      </h3>
      <div className="participant-fields" hidden={!!review}>
        {fields.map(({ label, ...input }) => (
          <label key={input.name}>
            {label} <span aria-hidden="true">*</span>
            <input
              {...input}
              required
              maxLength={150}
              pattern={input.type === "tel" ? "\\+?\\d(?:[ \\-]?\\d){6,14}" : input.type === "text" ? ".*\\S.*" : undefined}
              title={input.type === "tel" ? "Enter your WhatsApp number, including the country code if needed." : undefined}
              placeholder={input.name === "year" ? "e.g. 2nd year" : undefined}
            />
          </label>
        ))}
      </div>
      {review && (
        <dl className="participant-fields">
          {fields.map(({ name, label }) => (
            <div key={name}>
              <dt>{label}</dt>
              <dd>{String(review.get(name))}</dd>
            </div>
          ))}
        </dl>
      )}
      <section className="fee-payment" aria-labelledby="payment-heading">
        <h3 id="payment-heading"><QrCode aria-hidden="true" />Fee payment</h3>
        <div className="payment-layout" hidden={!!review}>
          <img className="payment-qr" src="/payment-qr.png" alt={demoQr ? "Demo QR code, no payment" : "Registration fee QR code"} />
          <div>
            <label>
              Payment screenshot <span aria-hidden="true">*</span>
              <input
                type="file"
                name="receipt"
                required
                accept={receiptTypes.join(",")}
                aria-describedby="receipt-formats"
                onChange={({ currentTarget }) => {
                  const file = currentTarget.files?.[0];
                  const invalid = file && (!receiptTypes.includes(file.type) || !file.size || file.size > receiptLimit);
                  currentTarget.setCustomValidity(invalid ? "Choose a JPG, PNG or WebP screenshot up to 3 MB." : "");
                  setReceipt(invalid ? null : file ?? null);
                  if (invalid) currentTarget.reportValidity();
                }}
              />
            </label>
            <small id="receipt-formats">JPG, PNG or WebP · Max 3 MB</small>
          </div>
        </div>
        {receipt && previewUrl && (
          <figure>
            <img src={previewUrl} alt="Selected payment screenshot" />
            <figcaption>{receipt.name}</figcaption>
          </figure>
        )}
      </section>
      {error && <p role="alert">{error}</p>}
      <div className="participant-actions">
        {review ? (
          <>
            <button type="button" disabled={sending} className="glass-btn" onClick={() => { setError(""); setReview(null); }}>Edit details</button>
            {canSubmit && <button type="button" className="primary" disabled={sending} onClick={submit}>
              {sending ? "Submitting…" : "Submit registration"}
            </button>}
          </>
        ) : (
          <button key="review" type="submit" className="primary">Review details</button>
        )}
      </div>
    </form>
  );
}
