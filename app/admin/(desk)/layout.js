import { redirect } from "next/navigation";
import AdminNav from "../_components/AdminNav";
import { getSession } from "@/lib/auth/server-session";

export const dynamic = "force-dynamic";

export default async function DeskLayout({ children }) {
  // Middleware only checks the signature; this also checks the session version
  // so sessions end after a password change.
  if (!(await getSession())) redirect("/api/admin/logout");

  return (
    <div className="w-4/5 mx-auto pt-20 pb-20 flex flex-col gap-10 md:flex-row">
      <AdminNav />
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
