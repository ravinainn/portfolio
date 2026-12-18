"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Field from "../_components/Field";

export default function ResetForm({ token }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Reset failed");
      setDone(true);
      setTimeout(() => router.push("/admin/login"), 1500);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="w-4/5 max-w-sm mx-auto pt-32">
      <h1 className="text-base md:text-2xl md:font-medium tracking-wide pb-8">
        reset password
      </h1>
      {!token ? (
        <p className="text-sm text-red-600">
          This reset link is missing its token.{" "}
          <Link href="/admin/forgot-password" className="underline">
            Request a new one
          </Link>
          .
        </p>
      ) : done ? (
        <p className="text-sm text-gray-700">
          Password updated. Redirecting to sign in...
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <Field
            label="new password"
            type="password"
            value={password}
            onChange={setPassword}
            hint="At least 8 characters."
          />
          <Field
            label="confirm new password"
            type="password"
            value={confirm}
            onChange={setConfirm}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={busy || !password}
            className="text-sm w-fit font-semibold hover:font-medium bg-neutral-700 hover:bg-black rounded-3xl text-white px-8 py-2 disabled:opacity-50"
          >
            {busy ? "saving..." : "set new password"}
          </button>
        </form>
      )}
    </div>
  );
}
