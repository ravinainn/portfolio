"use client";
import { useState } from "react";
import Field from "../../_components/Field";

export default function AccountForm({ email }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ type: "idle", text: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (next !== confirm) {
      setStatus({ type: "error", text: "New passwords do not match." });
      return;
    }
    setBusy(true);
    setStatus({ type: "idle", text: "" });
    try {
      const res = await fetch("/api/admin/password/change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const json = await res.json();
      if (res.status === 423) {
        // Locked after 3 wrong attempts: the session is gone, send to sign in.
        setStatus({ type: "error", text: json.error });
        setTimeout(() => (window.location.href = "/admin/login"), 3000);
        return;
      }
      if (!res.ok) throw new Error(json.error || "Could not change password");
      setCurrent("");
      setNext("");
      setConfirm("");
      setStatus({
        type: "ok",
        text: "Password changed. Other devices have been signed out.",
      });
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8 max-w-2xl">
      <div>
        <h1 className="text-base md:text-2xl md:font-medium tracking-wide">
          account
        </h1>
        <p className="text-sm text-gray-500 pt-1">
          Signed in as {email || "admin"}. Change your password below. If you
          forget it, use &quot;forgot password?&quot; on the sign in page.
        </p>
      </div>
      <Field
        label="current password"
        type="password"
        value={current}
        onChange={setCurrent}
      />
      <Field
        label="new password"
        type="password"
        value={next}
        onChange={setNext}
        hint="At least 8 characters."
      />
      <Field
        label="confirm new password"
        type="password"
        value={confirm}
        onChange={setConfirm}
      />
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={busy || !current || !next}
          className="text-sm w-fit font-semibold hover:font-medium bg-neutral-700 hover:bg-black rounded-3xl text-white px-8 py-2 disabled:opacity-50"
        >
          {busy ? "saving..." : "change password"}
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
