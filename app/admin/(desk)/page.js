import Link from "next/link";
import { adminSections } from "@/lib/admin/sections";
import { getContentMeta } from "@/lib/content/getContent";

export const dynamic = "force-dynamic";

function formatDate(iso) {
  if (!iso) return "not saved yet (using defaults)";
  return `updated ${new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  })}`;
}

export default async function Dashboard() {
  const meta = await getContentMeta();
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-base md:text-2xl md:font-medium tracking-wide">
        dashboard
      </h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {adminSections.map((s) => (
          <Link
            key={s.key}
            href={s.href}
            className="border border-gray-300 rounded-sm p-4 shadow-md hover:shadow-lg transition-shadow"
          >
            <h2 className="text-sm font-medium text-gray-900">{s.label}</h2>
            <p className="text-sm text-gray-500">{s.description}</p>
            <p className="text-xs text-gray-500 pt-2">
              {formatDate(meta[s.key])}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
