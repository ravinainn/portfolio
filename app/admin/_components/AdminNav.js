"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { adminSections } from "@/lib/admin/sections";

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  const signOut = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const linkClass = (active) =>
    `normal-text block py-1 ${active ? "font-bold underline" : "font-medium"}`;

  return (
    <nav className="flex flex-col gap-1 md:w-56 shrink-0">
      <h2 className="text-xs font-extrabold pb-2">ADMIN DESK</h2>
      <Link href="/admin" className={linkClass(pathname === "/admin")}>
        dashboard
      </Link>
      {adminSections.map((s) => (
        <Link
          key={s.key}
          href={s.href}
          className={linkClass(pathname === s.href)}
        >
          {s.label.toLowerCase()}
        </Link>
      ))}
      <div className="pt-4 flex flex-col gap-1">
        <Link
          href="/admin/account"
          className={linkClass(pathname === "/admin/account")}
        >
          account
        </Link>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="normal-text text-gray-500"
        >
          view site
        </a>
        <button
          type="button"
          onClick={signOut}
          className="normal-text text-left text-gray-500 hover:text-black"
        >
          sign out
        </button>
      </div>
    </nav>
  );
}
