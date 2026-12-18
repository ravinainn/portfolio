import Hero from "../_components/Work/hero";
import Project from "../_components/Work/projects";
import { getContent } from "@/lib/content/getContent";

export const revalidate = 60;

export default async function Home() {
  const [hero, projects] = await Promise.all([
    getContent("hero"),
    getContent("projects"),
  ]);
  return (
    <div className="w-4/5 mx-auto">
      <Hero {...hero} />
      <Project items={projects.items} />
    </div>
  );
}
