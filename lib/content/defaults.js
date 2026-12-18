// Local fallback content. Used when the database is unreachable or a section
// has not been saved yet. Also the source for `npm run seed`.
export const defaultContent = {
  site: {
    title: "Ravi Nain",
    description: "Portfolio of Ravi Nain, software development engineer.",
    brand: "RAVI NAIN",
    navLinks: [
      { label: "work", href: "/" },
      { label: "about", href: "/about" },
    ],
    footerName: "Ravi Nain",
  },
  hero: {
    headline:
      "hello! i'm a software development engineer building powerful and efficient software solutions.",
    badge: "Currently @ Veersa Technologies",
    ctaText: "",
    ctaHref: "",
  },
  projects: {
    items: [
      {
        id: "uifry",
        title: "Uifry",
        description: "single page website",
        url: "https://uifry-ravi.vercel.app",
        imageUrl: "/project-images/uifry.png",
        alt: "Uifry",
      },
      {
        id: "url-shortener",
        title: "URL Shortener",
        description: "Generate short url for long urls",
        url: "https://rshort.vercel.app",
        imageUrl: "/project-images/urlShortner.png",
        alt: "URL Shortner",
      },
      {
        id: "dont-chat",
        title: "Dont Chat",
        description: "Simplest way to chat online",
        url: "https://dontchat.vercel.app",
        imageUrl: "/project-images/dontchat.png",
        alt: "Dont Chat",
      },
    ],
  },
  connect: {
    heading: "let's connect",
    email: "raviinainn@gmail.com",
    resumeUrl:
      "https://drive.google.com/file/d/14McfKWnau6n9taZ2dEIqOsrcbRFx2r1O/view?usp=sharing",
  },
  experience: {
    jobs: [
      {
        id: "veersa",
        role: "Software Engineer Intern",
        company: "Veersa Technologies",
        location: "Noida",
        start: "Aug 2024",
        end: "Present",
      },
      {
        id: "ai-shala",
        role: "SDE Intern",
        company: "Ai-Shala Technologies",
        location: "Delhi",
        start: "July 2024",
        end: "Aug 2024",
      },
    ],
  },
  education: {
    items: [
      {
        id: "ggsipu",
        school: "Guru Gobind Singh Indraprastha University",
        location: "Delhi",
        course: "Bachelor of Technology in CSE",
        marks: "9.1 CGPA",
        batch: "2021-2025",
      },
      {
        id: "vivekanand",
        school: "Vivekanand School",
        location: "Delhi",
        course: "High School",
        marks: "93.25 %",
        batch: "2020-2021",
      },
    ],
  },
  skills: {
    groups: [
      {
        id: "frontend",
        domain: "Frontend",
        skills: "ReactJS, TailwindCSS, NextJS",
      },
      {
        id: "backend",
        domain: "Backend",
        skills:
          "Spring/Spring Boot, PostgreSQL ,NodeJS, ExpressJS, MySQL, MongoDB, NextJS",
      },
      {
        id: "language",
        domain: "Language",
        skills: "C/C++, Python, Java, Javascript",
      },
    ],
  },
};
