/*
 * One labelled input (or textarea) with its error message.
 * It uses the same markup and classes as the contact form.
 */
export default function FormField({
  id,
  label,
  type = "text",
  value,
  onChange,
  error,
  multiline = false,
  ...inputProps
}) {
  const errorId = `${id}-error`;
  const shared = {
    id,
    name: id,
    value,
    onChange,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? errorId : undefined,
    ...inputProps,
  };
  return (
    <div className="form-row">
      <label htmlFor={id}>
        {label}
        {multiline ? <textarea rows="4" {...shared} /> : <input type={type} {...shared} />}
      </label>
      {error && (
        <p className="field-error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
