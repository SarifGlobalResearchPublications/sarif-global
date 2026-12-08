import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { generateImageKitAuthParams } from "@/lib/imagekit";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "content_manager"]);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const params = generateImageKitAuthParams();
    return NextResponse.json(params);
  } catch {
    return NextResponse.json(
      { error: "ImageKit is not configured on the server." },
      { status: 500 }
    );
  }
}
