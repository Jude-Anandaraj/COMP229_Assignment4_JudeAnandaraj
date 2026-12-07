import { missionStatement, profile, skills } from "../data/siteContent.js";
import Logo from "./Logo.jsx";

/*
 * Shared frame for the Sign in and Sign up pages:
 * a branded panel on the left and the form card on the right.
 */
export default function AuthLayout({ kicker, title, intro, children, footer }) {
  return (
    <div className="auth-page">
      <aside className="auth-aside" aria-hidden="true">
        <div className="auth-aside-glow" />
        <div className="auth-mark">
          <Logo />
        </div>
        <p className="kicker">
          {profile.legalName} · {profile.role}
        </p>
        <p className="auth-aside-title">
          Code, games, and 3D,
          <br />
          <em>made to be played.</em>
        </p>
        <blockquote className="auth-quote">{missionStatement}</blockquote>
        <ul className="auth-skills">
          {skills.slice(0, 6).map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
        <p className="auth-aside-note">{profile.location}</p>
      </aside>

      <section className="auth-card" aria-labelledby="auth-title">
        <p className="kicker">{kicker}</p>
        <h1 id="auth-title">{title}</h1>
        <p className="auth-intro">{intro}</p>
        {children}
        {footer && <div className="auth-switch">{footer}</div>}
      </section>
    </div>
  );
}
