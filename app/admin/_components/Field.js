"use client";

const inputClass =
  "border text-sm font-medium p-2 border-gray-300 rounded-sm outline-none focus:border-gray-500 w-full";

export default function Field({
  label,
  value,
  onChange,
  error,
  hint,
  multiline = false,
  placeholder,
  type = "text",
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-normal uppercase">{label}</label>
      {multiline ? (
        <textarea
          className={`${inputClass} h-24`}
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          className={inputClass}
          type={type}
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
      {error && <p className="text-xs text-red-600">{label} {error}</p>}
    </div>
  );
}
