import { Clock3, Rocket } from "lucide-react";
import { formatLongDate, type RegistrationStatus } from "./siteConfig";

type RegistrationSectionProps = {
  edition: string;
  status: RegistrationStatus;
  statusMessage: string;
  firstDayDate: Date;
  location: string;
  onRegister: () => void;
};

export default function RegistrationSection({
  edition,
  status,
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
      {status === "open" ? (
        <div className="registration-card open-card">
          <Rocket />
          <h3>Registrations Open</h3>
          <p>Secure your seat for ML Efficient {edition}.</p>
          <button className="primary" onClick={onRegister}>Complete Registration</button>
        </div>
      ) : (
        <div className="registration-card">
          <div className="registration-status-icon"><Clock3 /></div>
          <h3>{status === "soon" ? "Registration details soon" : status === "upcoming" ? "Registration opens soon" : "Registrations Closed"}</h3>
          <p>{statusMessage}</p>
          <p>See you at the event on <b>{formatLongDate(firstDayDate)}</b> at {location}.</p>
        </div>
      )}
    </section>
  );
}
