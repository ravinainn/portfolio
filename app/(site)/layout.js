import NavBar from "../_components/navbar";
import Footer from "../_components/footer";
import { getContent } from "@/lib/content/getContent";

export default async function SiteLayout({ children }) {
  const site = await getContent("site");
  return (
    <>
      <NavBar brand={site.brand} navLinks={site.navLinks} />
      {children}
      <Footer name={site.footerName} />
    </>
  );
}
