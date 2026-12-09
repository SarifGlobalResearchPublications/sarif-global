import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp, sanitizeText } from "@/lib/security";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);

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

    // Honeypot anti-spam check: bots fill hidden fields, humans do not.
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ success: true }, { status: 201 });
    }

    const name = sanitizeText(body.name, 120);
    const role = sanitizeText(body.role, 120);
    const discipline = sanitizeText(body.discipline, 120);
    const quote = sanitizeText(body.quote, 1200);
    const rating = Number(body.rating);

    if (name.length < 2 || role.length < 2 || discipline.length < 2) {
      return NextResponse.json(
        { error: "Please provide your name, role, and discipline." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Please select a rating between 1 and 5 stars." },
        { status: 400 }
      );
    }

    if (quote.length < 20) {
      return NextResponse.json(
        { error: "Please write at least 20 characters in your review." },
        { status: 400 }
      );
    }

    // Rate limit only well-formed submissions, so typos/validation errors
    // don't use up a visitor's quota. 20 reviews per hour per IP.
    const rate = checkRateLimit(`public-review:${ip}`, 20, 60 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many submissions. Please try again in ${Math.ceil(rate.retryAfterSeconds / 60)} minutes.`,
        },
        { status: 429 }
      );
    }

    const supabase = createSupabaseAdminClient();

    // Block rapid duplicate submissions of the same review text.
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { data: existing } = await supabase
      .from("scholar_reviews")
      .select("id")
      .eq("name", name)
      .eq("quote", quote)
      .gte("created_at", tenMinutesAgo)
      .limit(1);

    if (existing && existing.length > 0) {
      return NextResponse.json(
        { error: "We have already received this review." },
        { status: 409 }
      );
    }

    // Always saved as "pending": nothing is public until an admin approves it.
    const { error } = await supabase.from("scholar_reviews").insert({
      name,
      role,
      discipline,
      rating,
      quote,
      status: "pending",
    });

    if (error) {
      return NextResponse.json(
        { error: "Unable to submit your review at this moment." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
