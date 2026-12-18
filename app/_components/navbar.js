"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavBar({ brand, navLinks = [] }) {
  const pathname = usePathname();
  return (
    <div className="w-screen flex justify-center">
      <div className="pt-20 w-4/5 flex justify-between">
        <h1 className="normal-text font-semibold antialiased">{brand}</h1>
        <div className="normal-text font-medium flex gap-4">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={` ${
                pathname === link.href ? "font-bold underline" : ""
              } `}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
