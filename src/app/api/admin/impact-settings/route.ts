import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import { getClientIp, sanitizeText } from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ROLES = ["super_admin", "content_manager"] as const;

export async function GET() {
  const auth = await requireAdminApi(ROLES);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("impact_section_settings")
    .select("*")
    .eq("site_key", "default")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Failed to load section settings." },
      { status: 500 }
    );
  }
  return NextResponse.json({ item: data });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi(ROLES);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const eyebrow = sanitizeText(body.eyebrow, 80);
  const headingPlain = sanitizeText(body.heading_plain, 120);
  const headingHighlight = sanitizeText(body.heading_highlight, 120);
  const ratingText = sanitizeText(body.rating_text, 80);
  const showRating = body.show_rating !== false;

  if (!headingPlain && !headingHighlight) {
    return NextResponse.json(
      { error: "The section heading cannot be empty." },
      { status: 400 }
    );
  }
  if (showRating && !ratingText) {
    return NextResponse.json(
      { error: "Enter the rating text or turn the rating badge off." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("impact_section_settings")
    .upsert(
      {
        site_key: "default",
        eyebrow,
        heading_plain: headingPlain,
        heading_highlight: headingHighlight,
        show_rating: showRating,
        rating_text: ratingText,
        updated_by: auth.admin.id,
      },
      { onConflict: "site_key" }
    )
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Failed to save section settings." },
      { status: 500 }
    );
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "update",
    entityType: "impact_section_settings",
    entityId: data.id,
    summary: "Updated the Scholar Impact section heading and rating badge",
    ipAddress: getClientIp(request),
  });

  revalidatePath("/");
  return NextResponse.json({ item: data });
}
