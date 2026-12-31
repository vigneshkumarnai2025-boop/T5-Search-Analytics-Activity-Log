export default function Textarea({
  label,
  id,
  name,
  error,
  helperText,
  maxLength,
  value = '',
  required = false,
  rows = 4,
  className = '',
  ...props
}) {
  const textareaId = id || name;

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-semibold text-slate-700"
          >
            {label}
            {required && <span className="ml-0.5 text-rose-500">*</span>}
          </label>
        )}
        {maxLength && (
          <span className="text-xs text-slate-400">
            {String(value).length}/{maxLength}
          </span>
        )}
      </div>
      <textarea
        id={textareaId}
        name={name}
        rows={rows}
        value={value}
        maxLength={maxLength}
        required={required}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
          error
            ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
            : 'border-slate-300 focus:border-brand-500 focus:ring-brand-200'
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
      {!error && helperText && (
        <p className="mt-1.5 text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  );
}
