"use client";
import Image from "next/image";

export default function ProjectCard({ items = [] }) {
  const handleProject = (url) => {
    window.open(url, "_blank");
  };

  return (
    <div className="flex flex-wrap gap-4 justify-center">
      {items.map((project) => (
        <div
          key={project.id}
          onClick={() => handleProject(project.url)}
          className="relative hover:bg-blend-darken hover:cursor-pointer rounded-lg md:w-[38vw] shadow-md hover:shadow-lg transition-shadow z-0 group"
        >
          {project.imageUrl && (
            <Image
              className="rounded-lg"
              src={project.imageUrl}
              alt={project.alt || project.title}
              width={0}
              height={0}
              sizes="(min-width: 768px) 38vw, 100vw"
              style={{ width: "100%", height: "auto" }}
            />
          )}
          <div className="absolute bg-black opacity-0 group-hover:opacity-60 rounded-lg top-0 w-full h-full p-10 z-20"></div>
          <h4 className="text-lg font-semibold text-white top-0 absolute p-10 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-100">
            {project.title} <br />
            <span className="text-base font-medium">
              {project.description}
            </span>
          </h4>
        </div>
      ))}
    </div>
  );
}
