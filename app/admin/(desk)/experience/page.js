import { getContent } from "@/lib/content/getContent";
import Editor from "./Editor";

export const dynamic = "force-dynamic";

export default async function Page() {
  return <Editor initialData={await getContent("experience")} />;
}
