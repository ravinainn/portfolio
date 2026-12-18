import { MongoClient } from "mongodb";

let clientPromise = null;

function getClientPromise() {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;

  // Reuse the connection across hot reloads in dev
  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      global._mongoClientPromise = new MongoClient(uri, {
        serverSelectionTimeoutMS: 5000,
      }).connect();
    }
    return global._mongoClientPromise;
  }

  if (!clientPromise) {
    clientPromise = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
    }).connect();
  }
  return clientPromise;
}

async function getCollectionByName(name) {
  const promise = getClientPromise();
  if (!promise) return null;
  const client = await promise;
  return client.db(process.env.MONGODB_DB || "portfolio").collection(name);
}

// Returns the content_sections collection, or null when MONGODB_URI is unset.
export function getCollection() {
  return getCollectionByName("content_sections");
}

// Single-document collection holding the admin password hash and reset token.
export function getAdminCollection() {
  return getCollectionByName("admin_account");
}
