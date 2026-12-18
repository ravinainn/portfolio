import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/server-session";
import { getCollection } from "@/lib/db/mongo";
import { getContent } from "@/lib/content/getContent";
import { isSectionKey, validateSection } from "@/lib/content/schema";

export const dynamic = "force-dynamic";

async function guard(section) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSectionKey(section)) {
    return NextResponse.json({ error: "Unknown section" }, { status: 400 });
  }
  return null;
}

export async function GET(_request, { params }) {
  const denied = await guard(params.section);
  if (denied) return denied;
  const data = await getContent(params.section);
  return NextResponse.json({ section: params.section, data });
}

export async function PUT(request, { params }) {
  const denied = await guard(params.section);
  if (denied) return denied;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { data, errors } = validateSection(params.section, body);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Validation failed", errors }, { status: 422 });
  }

  try {
    const col = await getCollection();
    if (!col) {
      return NextResponse.json(
        { error: "Database is not configured (MONGODB_URI)." },
        { status: 503 }
      );
    }
    const updatedAt = new Date();
    await col.updateOne(
      { _id: params.section },
      { $set: { data, updatedAt } },
      { upsert: true }
    );

    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/", "layout");

    return NextResponse.json({
      section: params.section,
      data,
      updatedAt: updatedAt.toISOString(),
    });
  } catch (err) {
    console.error("[admin] save failed:", err.message);
    return NextResponse.json(
      { error: "Could not save to the database." },
      { status: 500 }
    );
  }
}
