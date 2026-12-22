import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { ChapterLesson } from "@/lib/schemas";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  await cookies();

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      cloudEnabled: false,
      chapters: [],
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ cloudEnabled: false, chapters: [] });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({
      cloudEnabled: true,
      authenticated: false,
      chapters: [],
    });
  }

  const { data, error } = await supabase
    .from("chapters")
    .select("id, lesson_json, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const chapters: ChapterLesson[] = (data || []).map((row) => ({
    ...(row.lesson_json as ChapterLesson),
    id: row.id,
    createdAt: row.created_at,
  }));

  return NextResponse.json({
    cloudEnabled: true,
    authenticated: true,
    chapters,
  });
}

export async function DELETE(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Cloud storage is not configured." },
      { status: 400 }
    );
  }

  const chapterId = request.nextUrl.searchParams.get("id");
  if (!chapterId) {
    return NextResponse.json(
      { error: "Missing chapter id." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase unavailable." },
      { status: 500 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error } = await supabase
    .from("chapters")
    .delete()
    .eq("id", chapterId)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
