export function Input({ label, className = "", ...props }) {
  return (
    <label className="block space-y-2">
      {label && (
        <span className="text-sm font-semibold tracking-tight text-slate-700 dark:text-slate-200">
          {label}
        </span>
      )}
      <input className={`field-control ${className}`} {...props} />
    </label>
  );
}
