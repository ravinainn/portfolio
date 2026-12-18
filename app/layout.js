import { Open_Sans } from "next/font/google";
import "./globals.css";
import { getContent } from "@/lib/content/getContent";

const openSans = Open_Sans({ subsets: ["latin"] });

export async function generateMetadata() {
  const site = await getContent("site");
  return {
    title: site.title,
    description: site.description,
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={openSans.className}>{children}</body>
    </html>
  );
}
