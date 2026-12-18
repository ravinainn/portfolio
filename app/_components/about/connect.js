"use client";
import Link from "next/link";
import { useState } from "react";

export default function Connect({ heading, email, resumeUrl }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
    website: "", // honeypot, hidden from real visitors
  });
  const [status, setStatus] = useState({ type: "idle", text: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };
  const onClickResume = () => {
    if (resumeUrl) window.open(resumeUrl, "_blank");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "sending", text: "sending..." });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not send your message.");
      setFormData({ name: "", email: "", message: "", website: "" });
      setStatus({ type: "ok", text: "Thanks! Your message has been sent." });
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    }
  };
  return (
    <div className="pt-20 flex flex-col gap-8 md:flex-row md:gap-0 md:justify-between">
      <div className="md:w-2/5">
        <h1 className="text-base md:text-2xl md:font-medium tracking-wide pb-3 md:pb-4">
          {heading}
        </h1>
        <div className="flex flex-col gap-1">
          {email && (
            <p className="text-xs font-medium md:font-normal md:text-sm ">
              Say hello at{" "}
              <Link
                href={`mailto:${email}`}
                className="underline cursor-pointer"
              >
                {email}
              </Link>
            </p>
          )}
          {resumeUrl && (
            <p className="text-xs font-medium md:font-normal md:text-sm">
              For more info, here&apos;s my{" "}
              <span
                onClick={onClickResume}
                role="button"
                className="underline cursor-pointer"
              >
                resume
              </span>
              .
            </p>
          )}
        </div>
      </div>
      <div className="md:w-3/5">
        <form onSubmit={handleSubmit} className=" flex flex-col gap-8">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-normal" htmlFor="name">
              NAME *
            </label>
            <input
              className="border text-sm font-medium p-2 border-gray-300 rounded-sm outline-none"
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-normal" htmlFor="email">
              Email *
            </label>

            <input
              className="border text-sm font-medium p-2 border-gray-300 rounded-sm outline-none"
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-normal " htmlFor="message">
              Message *
            </label>

            <textarea
              className="border text-sm font-medium p-2 h-32 border-gray-300 rounded-sm outline-none "
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
            />
          </div>
          <input
            type="text"
            name="website"
            value={formData.website}
            onChange={handleChange}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={status.type === "sending"}
              className="text-sm w-fit font-semibold hover:font-medium bg-neutral-700 hover:bg-black hover:black rounded-3xl text-white px-8 py-2 disabled:opacity-50"
            >
              submit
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
      </div>
    </div>
  );
}
