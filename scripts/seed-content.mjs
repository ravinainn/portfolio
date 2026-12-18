// Usage: npm run seed
// Copies project images to public/project-images, uploads them to Vercel Blob
// when BLOB_READ_WRITE_TOKEN is set, then upserts every content section.
import fs from "node:fs";
import path from "node:path";
import { MongoClient } from "mongodb";
import { loadEnv } from "./_env.mjs";

loadEnv();

const root = process.cwd();
const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "portfolio";

if (!uri) {
  console.error("MONGODB_URI is not set. Add it to .env.local (see .env.local.example).");
  process.exit(1);
}

// defaults.js is an ES module inside a CommonJS package, so load it via a data URL.
async function loadDefaults() {
  const source = fs.readFileSync(
    path.join(root, "lib/content/defaults.js"),
    "utf8"
  );
  const url = `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
  return (await import(url)).defaultContent;
}

const imageFiles = ["uifry.png", "urlShortner.png", "dontchat.png"];

function copyImages() {
  const dest = path.join(root, "public/project-images");
  fs.mkdirSync(dest, { recursive: true });
  for (const file of imageFiles) {
    fs.copyFileSync(path.join(root, "app/_assets", file), path.join(dest, file));
  }
  console.log(`Copied ${imageFiles.length} images to public/project-images/`);
}

async function uploadImages() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.log("BLOB_READ_WRITE_TOKEN not set: keeping local /project-images paths.");
    return {};
  }
  const { put } = await import("@vercel/blob");
  const urls = {};
  for (const file of imageFiles) {
    const blob = await put(
      `project-images/${file}`,
      fs.readFileSync(path.join(root, "app/_assets", file)),
      { access: "public", addRandomSuffix: false, allowOverwrite: true, contentType: "image/png" }
    );
    urls[file] = blob.url;
    console.log(`Uploaded ${file} -> ${blob.url}`);
  }
  return urls;
}

async function main() {
  const defaults = await loadDefaults();
  copyImages();
  const blobUrls = await uploadImages();

  if (Object.keys(blobUrls).length) {
    defaults.projects.items = defaults.projects.items.map((item) => {
      const file = path.basename(item.imageUrl);
      return { ...item, imageUrl: blobUrls[file] || item.imageUrl };
    });
  }

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  try {
    await client.connect();
    const col = client.db(dbName).collection("content_sections");
    for (const [key, data] of Object.entries(defaults)) {
      await col.updateOne(
        { _id: key },
        { $set: { data, updatedAt: new Date() } },
        { upsert: true }
      );
      console.log(`Seeded section: ${key}`);
    }
    console.log(`Done. ${Object.keys(defaults).length} sections in ${dbName}.content_sections`);
  } catch (err) {
    console.error(`Seed failed: ${err.message}`);
    if (/auth/i.test(err.message)) {
      console.error("Check the username and password in MONGODB_URI.");
    } else if (/ECONNREFUSED|ENOTFOUND|timed out|Server selection/i.test(err.message)) {
      console.error(
        "Could not reach MongoDB. For Atlas, add your IP under Network Access and check the cluster host."
      );
    }
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

main();
