"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Sign in failed");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const inputClass =
    "border text-sm font-medium p-2 border-gray-300 rounded-sm outline-none focus:border-gray-500";

  return (
    <div className="w-4/5 max-w-sm mx-auto pt-32">
      <h1 className="text-base md:text-2xl md:font-medium tracking-wide pb-8">
        admin sign in
      </h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-normal" htmlFor="email">
            EMAIL
          </label>
          <input
            id="email"
            type="email"
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-normal" htmlFor="password">
            PASSWORD
          </label>
          <input
            id="password"
            type="password"
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={busy}
            className="text-sm w-fit font-semibold hover:font-medium bg-neutral-700 hover:bg-black rounded-3xl text-white px-8 py-2 disabled:opacity-50"
          >
            {busy ? "signing in..." : "sign in"}
          </button>
          <Link
            href="/admin/forgot-password"
            className="text-xs text-gray-500 underline"
          >
            forgot password?
          </Link>
        </div>
      </form>
    </div>
  );
}
