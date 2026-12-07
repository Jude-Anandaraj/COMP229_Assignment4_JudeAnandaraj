import { useState } from "react";

// 0-4 score: length, mixed case, numbers, symbols
function passwordScore(value) {
  let score = 0;
  if (value.length >= 6) score += 1;
  if (value.length >= 10) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score += 1;
  return score;
}

const strengthLabels = ["Too short", "Weak", "Okay", "Good", "Strong"];

/*
 * Password input with a Show / Hide button.
 * With showStrength, a small bar shows how strong the password is.
 */
export default function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  showStrength = false,
  ...inputProps
}) {
  const [visible, setVisible] = useState(false);
  const errorId = `${id}-error`;
  const score = passwordScore(value);

  return (
    <div className="form-row">
      <label htmlFor={id}>{label}</label>
      <div className="password-wrap">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {showStrength && value && (
        <div className="strength" data-score={score} aria-live="polite">
          <span className="strength-bar">
            <span style={{ width: `${(score / 4) * 100}%` }} />
          </span>
          <span className="strength-label">{strengthLabels[score]}</span>
        </div>
      )}
      {error && (
        <p className="field-error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
