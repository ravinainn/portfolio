import ProjectCard from "../projectCard";

export default function Project({ items = [] }) {
  return (
    <div className="py-20">
      <ProjectCard items={items} />
    </div>
  );
}
