import { NextResponse, type NextRequest } from "next/server";
import { logAdminActivity } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import {
  getClientIp,
  sanitizeEmail,
  sanitizeText,
  sanitizeUrl,
} from "@/lib/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await requireAdminApi(["super_admin"]);
  if (!auth.admin) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("website_settings")
    .select("*")
    .eq("site_key", "default")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ item: data });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi(["super_admin"]);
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

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("website_settings")
    .upsert(
      {
        site_key: "default",
        site_title:
          sanitizeText(body.site_title, 180) ||
          "SARIF | Scholarly Advancement & Research Innovation Forum",
        site_tagline:
          sanitizeText(body.site_tagline, 180) ||
          "Connect. Create. Protect. Publish. Progress.",
        logo_url: sanitizeUrl(body.logo_url) || "/images/logo/sarif_logo.png",
        logo_imagekit_file_id:
          sanitizeText(body.logo_imagekit_file_id, 120) || null,
        favicon_url: sanitizeUrl(body.favicon_url) || "/favicon.ico",
        contact_email: sanitizeEmail(body.contact_email) || "globalresearchpublications809@gmail.com",
        contact_phone: sanitizeText(body.contact_phone, 40) || "+91 9906851084",
        office_address:
          sanitizeText(body.office_address, 240) ||
          "Budgam, 191111- Jammu and Kashmir",
        google_maps_url: sanitizeUrl(body.google_maps_url) || null,
        linkedin_url: sanitizeUrl(body.linkedin_url) || null,
        whatsapp_url: sanitizeUrl(body.whatsapp_url) || null,
        twitter_url: sanitizeUrl(body.twitter_url) || null,
        youtube_url: sanitizeUrl(body.youtube_url) || null,
        footer_description: sanitizeText(body.footer_description, 600) || null,
        footer_copyright: sanitizeText(body.footer_copyright, 240) || null,
        seo_title: sanitizeText(body.seo_title, 180) || null,
        seo_description: sanitizeText(body.seo_description, 400) || null,
        og_image_url: sanitizeUrl(body.og_image_url) || null,
        updated_by: auth.admin.id,
      },
      { onConflict: "site_key" }
    )
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminActivity({
    adminId: auth.admin.id,
    adminEmail: auth.admin.email,
    actionType: "update_settings",
    entityType: "website_settings",
    entityId: data.id,
    summary: "Updated global website settings",
    ipAddress: getClientIp(request),
  });

  return NextResponse.json({ item: data });
}
