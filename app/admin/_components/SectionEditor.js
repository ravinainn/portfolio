"use client";
import { useState } from "react";

// Wraps a section form: holds state, saves via PUT, shows status and errors.
// children is a render function: (data, setData, errors) => JSX
export default function SectionEditor({
  section,
  title,
  description,
  initialData,
  children,
}) {
  const [data, setData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "idle", text: "" });

  const patch = (changes) => setData((prev) => ({ ...prev, ...changes }));

  const save = async (e) => {
    e.preventDefault();
    setStatus({ type: "saving", text: "saving..." });
    setErrors({});
    try {
      const res = await fetch(`/api/admin/content/${section}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (!res.ok) {
        setErrors(json.errors || {});
        throw new Error(
          json.errors ? "Please fix the highlighted fields." : json.error
        );
      }
      setData(json.data);
      setStatus({ type: "ok", text: "Saved. The site is updating." });
    } catch (err) {
      setStatus({ type: "error", text: err.message || "Save failed" });
    }
  };

  return (
    <form onSubmit={save} className="flex flex-col gap-8 max-w-2xl">
      <div>
        <h1 className="text-base md:text-2xl md:font-medium tracking-wide">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-gray-500 pt-1">{description}</p>
        )}
      </div>
      {children(data, patch, errors)}
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={status.type === "saving"}
          className="text-sm w-fit font-semibold hover:font-medium bg-neutral-700 hover:bg-black rounded-3xl text-white px-8 py-2 disabled:opacity-50"
        >
          save
        </button>
        {status.text && (
          <p
            className={`text-sm ${
              status.type === "error" ? "text-red-600" : "text-gray-500"
            }`}
          >
            {status.text}
          </p>
        )}
      </div>
    </form>
  );
}
