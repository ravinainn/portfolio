"use client";
import { useState } from "react";
import Link from "next/link";
import Field from "../_components/Field";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/admin/password/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Something went wrong");
      setMessage(json.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-4/5 max-w-sm mx-auto pt-32">
      <h1 className="text-base md:text-2xl md:font-medium tracking-wide pb-2">
        forgot password
      </h1>
      <p className="text-sm text-gray-500 pb-8">
        Enter the admin email and we will send a reset link that works for 30
        minutes.
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Field label="email" type="email" value={email} onChange={setEmail} />
        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-gray-700">{message}</p>}
        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={busy || !email}
            className="text-sm w-fit font-semibold hover:font-medium bg-neutral-700 hover:bg-black rounded-3xl text-white px-8 py-2 disabled:opacity-50"
          >
            {busy ? "sending..." : "send reset link"}
          </button>
          <Link href="/admin/login" className="text-xs text-gray-500 underline">
            back to sign in
          </Link>
        </div>
      </form>
    </div>
  );
}
