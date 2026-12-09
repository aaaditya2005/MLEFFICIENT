import { useEffect, useState } from "react";
import { defaultConfig, mergeConfig, type SiteConfig } from "./siteConfig";

export default function AdminPanel() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [config, setConfig] = useState<SiteConfig>(defaultConfig);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => {
        setAuthenticated(response.ok);
        return response.ok ? fetch("/api/config") : null;
      })
      .then((response) => response?.ok ? response.json() : {})
      .then((value) => setConfig(mergeConfig(value)))
      .finally(() => setCheckingSession(false));
  }, []);

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginError("");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: username.trim(), password }),
    });
    if (!response.ok) {
      setLoginError(response.status === 429 ? "Too many attempts. Try again later." : "Incorrect admin credentials.");
      return;
    }
    setAuthenticated(true);
    setPassword("");
    const configResponse = await fetch("/api/config");
    if (configResponse.ok) setConfig(mergeConfig(await configResponse.json()));
  };

  const save = async () => {
    setSaveError("");
    const response = await fetch("/api/config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    if (!response.ok) {
      setSaveError("Could not save changes. Configure persistent storage for this deployment and try again.");
      return;
    }
    localStorage.setItem("ml-efficient-site-config", JSON.stringify(config));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  if (checkingSession) return <main className="admin-page admin-login-page"><p>Checking session...</p></main>;

  if (!authenticated) {
    return (
      <main className="admin-page admin-login-page">
        <form className="admin-login" onSubmit={login}>
          <div className="admin-brand">ML <span>Efficient</span></div>
          <h1>Admin Access</h1>
          <label>Username<input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" /></label>
          {loginError && <p className="admin-error">{loginError}</p>}
          <button className="admin-save" type="submit">Sign in</button>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div><span>ML Efficient 3.0</span><h1>Event Controls</h1></div>
        <div className="admin-actions">
          <button onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); setAuthenticated(false); }}>Logout</button>
          <button className="admin-save" onClick={save}>{saved ? "Saved" : "Save changes"}</button>
        </div>
      </header>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <button onClick={() => document.getElementById("admin-dates")?.scrollIntoView({ behavior: "smooth" })}>Dates &amp; registration</button>
          <button onClick={() => document.getElementById("admin-problems")?.scrollIntoView({ behavior: "smooth" })}>Problem statements</button>
        </aside>
        <div className="admin-content">
          <section className="admin-card" id="admin-dates">
            <div className="admin-section-title"><span>01</span><div><h2>Dates &amp; registration</h2><p>Day 0 is the evening before Day 1; the countdown follows that date at 7 PM.</p></div></div>
            <div className="admin-grid">
              <label>Day 1 date<input type="date" value={config.firstDayDate} onChange={(event) => setConfig({ ...config, firstDayDate: event.target.value })} /></label>
              <label>Day 2 date<input type="date" min={config.firstDayDate} value={config.secondDayDate} onChange={(event) => setConfig({ ...config, secondDayDate: event.target.value })} /></label>
              <label>Registration opens<input type="datetime-local" value={config.registrationStart.slice(0, 16)} onChange={(event) => setConfig({ ...config, registrationStart: event.target.value })} /></label>
              <label>Registration closes<input type="datetime-local" value={config.registrationEnd.slice(0, 16)} onChange={(event) => setConfig({ ...config, registrationEnd: event.target.value })} /></label>
              <div className="admin-span-2">
                <span className="admin-field-label">Registration form</span>
                <div className="registration-mode" role="group" aria-label="Registration form status">
                  <button type="button" className={config.registrationMode === "automatic" ? "selected" : ""} onClick={() => setConfig({ ...config, registrationMode: "automatic" })}>Follow dates</button>
                  <button type="button" className={config.registrationMode === "open" ? "selected" : ""} onClick={() => setConfig({ ...config, registrationMode: "open" })}>Open now</button>
                  <button type="button" className={config.registrationMode === "closed" ? "selected closed" : ""} onClick={() => setConfig({ ...config, registrationMode: "closed" })}>Close now</button>
                </div>
                <p className="admin-help">Date mode follows the opening and closing times above. An active Google Form link is required.</p>
              </div>
              <label>Results announcement<input type="datetime-local" value={config.resultsAnnouncement.slice(0, 16)} onChange={(event) => setConfig({ ...config, resultsAnnouncement: event.target.value })} /></label>
              <label>Event location<input value={config.location} onChange={(event) => setConfig({ ...config, location: event.target.value })} /></label>
              <label className="admin-span-2">Google Form link<input type="url" placeholder="https://forms.google.com/..." value={config.googleFormUrl} onChange={(event) => setConfig({ ...config, googleFormUrl: event.target.value })} /></label>
            </div>
          </section>
          <section className="admin-card" id="admin-problems">
            <div className="admin-section-title"><span>02</span><div><h2>Hackathon problem statements</h2><p>Add any number of statements and publish each one when it is ready.</p></div></div>
            <div className="problem-admin-list">
              {config.problemStatements.map((statement, index) => (
                <div className="problem-admin-item" key={`problem-${index}`}>
                  <label>Statement title<input value={statement.title} onChange={(event) => setConfig({ ...config, problemStatements: config.problemStatements.map((item, itemIndex) => itemIndex === index ? { ...item, title: event.target.value } : item) })} /></label>
                  <label>Statement description<textarea rows={3} value={statement.description} onChange={(event) => setConfig({ ...config, problemStatements: config.problemStatements.map((item, itemIndex) => itemIndex === index ? { ...item, description: event.target.value } : item) })} /></label>
                  <label>Statement link<input type="url" placeholder="https://..." value={statement.url} onChange={(event) => setConfig({ ...config, problemStatements: config.problemStatements.map((item, itemIndex) => itemIndex === index ? { ...item, url: event.target.value } : item) })} /></label>
                  <label className="admin-toggle"><input type="checkbox" checked={statement.released} disabled={!statement.title.trim() || !statement.description.trim()} onChange={(event) => setConfig({ ...config, problemStatements: config.problemStatements.map((item, itemIndex) => itemIndex === index ? { ...item, released: event.target.checked } : item) })} /> Released on website</label>
                  <button className="admin-remove" type="button" onClick={() => setConfig({ ...config, problemStatements: config.problemStatements.filter((_, itemIndex) => itemIndex !== index) })}>Remove</button>
                </div>
              ))}
            </div>
            <button className="admin-add" type="button" onClick={() => setConfig({ ...config, problemStatements: [...config.problemStatements, { title: "", description: "", url: "", released: false }] })}>+ Add problem statement</button>
          </section>
          {saveError && <p className="admin-error">{saveError}</p>}
        </div>
      </div>
    </main>
  );
}
