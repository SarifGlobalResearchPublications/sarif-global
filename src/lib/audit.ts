import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface AuditLogPayload {
  adminId?: string | null;
  adminEmail?: string | null;
  actionType: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}

export async function logAdminActivity(payload: AuditLogPayload): Promise<void> {
  try {
    const supabase = createSupabaseAdminClient();
    await supabase.from("activity_logs").insert({
      admin_id: payload.adminId ?? null,
      admin_email: payload.adminEmail ?? null,
      action_type: payload.actionType,
      entity_type: payload.entityType,
      entity_id: payload.entityId ?? null,
      summary: payload.summary,
      metadata: payload.metadata ?? {},
      ip_address: payload.ipAddress ?? null,
    });
  } catch {
    // Audit logging must not crash primary requests, though failures are isolated.
  }
}
