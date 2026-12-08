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
    const rate = checkRateLimit(`public-enq:${ip}`, 8, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many enquiries. Please try again in ${rate.retryAfterSeconds} seconds.`,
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

    const name = sanitizeText(body.name, 120);
    const email = sanitizeEmail(body.email);
    const phone = sanitizeText(body.phone, 40) || null;
    const subject = sanitizeText(body.enquiryType ?? body.subject, 160);
    const serviceInterested =
      sanitizeText(body.serviceInterested ?? body.enquiryType, 160) || null;
    const message = sanitizeText(body.message, 3000);
    const consent = body.consent === undefined ? true : Boolean(body.consent);

    if (!name || !email || !isValidEmail(email) || !subject || !message) {
      return NextResponse.json(
        {
          error:
            "Please provide your name, a valid email, enquiry type, and message.",
        },
        { status: 400 }
      );
    }

    if (!consent) {
      return NextResponse.json(
        { error: "Consent is required to submit an enquiry." },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdminClient();

    // Prevent duplicate rapid submissions
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const { data: existing } = await supabase
      .from("contact_enquiries")
      .select("id")
      .eq("email", email)
      .eq("subject", subject)
      .gte("created_at", fiveMinutesAgo)
      .limit(1);

    if (existing && existing.length > 0) {
      return NextResponse.json(
        {
          error:
            "We have already received this enquiry. Please wait a few minutes before submitting again.",
        },
        { status: 409 }
      );
    }

    const { data, error } = await supabase
      .from("contact_enquiries")
      .insert({
        name,
        email,
        phone,
        subject,
        service_interested: serviceInterested,
        message,
        consent,
        status: "new",
        ip_hash: hashIp(ip),
      })
      .select("id, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Unable to submit your enquiry at this moment." },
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
