import { getCollection } from "../db/mongo";
import { defaultContent } from "./defaults";
import { SECTION_KEYS } from "./schema";

function merge(key, data) {
  const base = defaultContent[key];
  if (!data || typeof data !== "object") return base;
  return { ...base, ...data };
}

// Returns { [key]: { data, updatedAt } } for every stored section,
// or {} if the database is unset or unreachable.
async function readStored() {
  try {
    const col = await getCollection();
    if (!col) return {};
    const docs = await col.find({}).toArray();
    return Object.fromEntries(docs.map((d) => [d._id, d]));
  } catch (err) {
    console.error("[content] database read failed, using defaults:", err.message);
    return {};
  }
}

export async function getContent(key) {
  const stored = await readStored();
  return merge(key, stored[key]?.data);
}

export async function getAllContent() {
  const stored = await readStored();
  return Object.fromEntries(
    SECTION_KEYS.map((key) => [key, merge(key, stored[key]?.data)])
  );
}

// For the admin dashboard: includes updatedAt (ISO string) or null.
export async function getContentMeta() {
  const stored = await readStored();
  return Object.fromEntries(
    SECTION_KEYS.map((key) => [
      key,
      stored[key]?.updatedAt
        ? new Date(stored[key].updatedAt).toISOString()
        : null,
    ])
  );
}
