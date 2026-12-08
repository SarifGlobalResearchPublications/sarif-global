import { NextResponse, type NextRequest } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  isValidEmail,
  sanitizeEmail,
} from "@/lib/security";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`admin-reset:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many reset requests. Please try again in ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      email?: unknown;
    } | null;
    const email = sanitizeEmail(body?.email);

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || "https://sarif-global.netlify.app";
    const supabase = await createSupabaseServerClient();

    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${siteUrl}/admin/login?reset=sent`,
    });

    // Always return generic success message to prevent email enumeration
    return NextResponse.json({
      success: true,
      message:
        "If an active administrator account matches that email, a password reset link has been sent.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process password reset request." },
      { status: 500 }
    );
  }
}
