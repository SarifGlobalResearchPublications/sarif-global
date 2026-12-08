import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  checkRateLimit,
  getClientIp,
  hashIp,
  isValidEmail,
  sanitizeEmail,
  sanitizeText,
} from "@/lib/security";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`public-app:${ip}`, 8, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many submissions. Please try again in ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    if (!body) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    // Honeypot anti-spam check
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ success: true }, { status: 201 });
    }

    const fullName = sanitizeText(body.fullName, 120);
    const email = sanitizeEmail(body.email);
    const phone = sanitizeText(body.phone, 40);
    const country = sanitizeText(body.country, 80) || null;
    const city = sanitizeText(body.city, 80) || null;
    const organization = sanitizeText(body.institution ?? body.organization, 160) || null;
    const designation = sanitizeText(body.designation, 120) || null;
    const academicBackground = sanitizeText(body.academicBackground, 160) || null;
    const areaOfInterest = sanitizeText(body.areaOfInterest, 160) || null;
    const membershipCategory = sanitizeText(body.category ?? body.membershipCategory, 120);
    const message = sanitizeText(body.note ?? body.message, 2000) || null;
    const consent = body.consent === undefined ? true : Boolean(body.consent);
    const source = sanitizeText(body.source, 60) || "website_modal";

    if (!fullName || !email || !isValidEmail(email) || !phone || !membershipCategory) {
      return NextResponse.json(
        { error: "Please fill in all required fields with a valid email address." },
        { status: 400 }
      );
    }

    if (!consent) {
      return NextResponse.json(
        { error: "Consent is required to submit an application." },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdminClient();

    // Prevent rapid duplicate submissions within 5 minutes
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const { data: existing } = await supabase
      .from("community_applications")
      .select("id")
      .eq("email", email)
      .eq("membership_category", membershipCategory)
      .gte("created_at", fiveMinutesAgo)
      .limit(1);

    if (existing && existing.length > 0) {
      return NextResponse.json(
        {
          error:
            "Your application has already been received. Please wait a few minutes before submitting again.",
        },
        { status: 409 }
      );
    }

    const { data, error } = await supabase
      .from("community_applications")
      .insert({
        full_name: fullName,
        email,
        phone,
        country,
        city,
        organization,
        designation,
        academic_background: academicBackground,
        area_of_interest: areaOfInterest,
        membership_category: membershipCategory,
        message,
        consent,
        status: "new",
        source,
        ip_hash: hashIp(ip),
      })
      .select("id, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Unable to record your application at this moment." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, id: data.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
