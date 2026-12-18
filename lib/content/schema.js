export const SECTION_KEYS = [
  "site",
  "hero",
  "projects",
  "connect",
  "experience",
  "education",
  "skills",
];

export function isSectionKey(key) {
  return SECTION_KEYS.includes(key);
}

const str = (v) => (typeof v === "string" ? v.trim() : "");

function newId() {
  return Math.random().toString(36).slice(2, 10);
}

// Validates a list of objects. `fields` maps field -> required boolean.
function validateList(value, label, fields, errors) {
  if (!Array.isArray(value)) {
    errors[label] = "must be a list";
    return [];
  }
  return value.map((raw, i) => {
    const item = { id: str(raw?.id) || newId() };
    for (const [field, required] of Object.entries(fields)) {
      item[field] = str(raw?.[field]);
      if (required && !item[field]) {
        errors[`${label}.${i}.${field}`] = "is required";
      }
    }
    return item;
  });
}

const validators = {
  site(body, errors) {
    const data = {
      title: str(body.title),
      description: str(body.description),
      brand: str(body.brand),
      footerName: str(body.footerName),
      navLinks: [],
    };
    if (!data.title) errors.title = "is required";
    if (!data.brand) errors.brand = "is required";
    if (!Array.isArray(body.navLinks)) {
      errors.navLinks = "must be a list";
    } else {
      data.navLinks = body.navLinks.map((l, i) => {
        const link = { label: str(l?.label), href: str(l?.href) };
        if (!link.label) errors[`navLinks.${i}.label`] = "is required";
        if (!link.href) errors[`navLinks.${i}.href`] = "is required";
        return link;
      });
    }
    return data;
  },
  hero(body, errors) {
    const data = {
      headline: str(body.headline),
      badge: str(body.badge),
      ctaText: str(body.ctaText),
      ctaHref: str(body.ctaHref),
    };
    if (!data.headline) errors.headline = "is required";
    return data;
  },
  projects(body, errors) {
    return {
      items: validateList(
        body.items,
        "items",
        {
          title: true,
          description: false,
          url: true,
          imageUrl: false,
          alt: false,
        },
        errors
      ),
    };
  },
  connect(body, errors) {
    const data = {
      heading: str(body.heading),
      email: str(body.email),
      resumeUrl: str(body.resumeUrl),
    };
    if (!data.heading) errors.heading = "is required";
    if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) {
      errors.email = "must be a valid email";
    }
    return data;
  },
  experience(body, errors) {
    return {
      jobs: validateList(
        body.jobs,
        "jobs",
        {
          role: true,
          company: true,
          location: false,
          start: false,
          end: false,
        },
        errors
      ),
    };
  },
  education(body, errors) {
    return {
      items: validateList(
        body.items,
        "items",
        {
          school: true,
          location: false,
          course: false,
          marks: false,
          batch: false,
        },
        errors
      ),
    };
  },
  skills(body, errors) {
    return {
      groups: validateList(
        body.groups,
        "groups",
        { domain: true, skills: false },
        errors
      ),
    };
  },
};

// Returns { data, errors }. `errors` is empty when the body is valid.
export function validateSection(section, body) {
  const errors = {};
  if (!isSectionKey(section)) return { data: null, errors: { section: "unknown" } };
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { data: null, errors: { body: "must be an object" } };
  }
  const data = validators[section](body, errors);
  return { data, errors };
}
