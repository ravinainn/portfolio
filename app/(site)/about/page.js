import Connect from "../../_components/about/connect";
import Experience from "../../_components/about/Experience";
import SkillSet from "../../_components/about/SkillSet";
import { getContent } from "@/lib/content/getContent";

export const revalidate = 60;

export default async function Page() {
  const [connect, experience, education, skills] = await Promise.all([
    getContent("connect"),
    getContent("experience"),
    getContent("education"),
    getContent("skills"),
  ]);
  return (
    <div className="w-4/5 mx-auto pb-20">
      <Connect {...connect} />
      <Experience jobs={experience.jobs} education={education.items} />
      <SkillSet groups={skills.groups} />
    </div>
  );
}
