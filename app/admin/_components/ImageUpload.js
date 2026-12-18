"use client";
import { useState } from "react";
import Field from "./Field";

export default function ImageUpload({ value, onChange, error }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setMessage("");
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      onChange(json.url);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value}
          alt="Preview"
          className="w-48 rounded-sm border border-gray-300"
        />
      )}
      <Field
        label="image url"
        value={value}
        onChange={onChange}
        error={error}
        hint="Upload a file below or paste a URL / local path."
      />
      <label className="text-sm w-fit font-semibold border border-gray-300 rounded-3xl px-6 py-2 cursor-pointer hover:bg-gray-100">
        {busy ? "uploading..." : "upload image"}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          disabled={busy}
          onChange={handleFile}
        />
      </label>
      {message && <p className="text-xs text-red-600">{message}</p>}
    </div>
  );
}
