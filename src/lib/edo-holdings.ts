import type { SupabaseClient } from "@supabase/supabase-js";
import type { EdoHoldingInput } from "@/lib/edo-holding-input";

export const EDO_HOLDINGS_PAGE_SIZE = 25;

export interface EdoHolding {
  id: string;
  purchase_date: string;
  bond_count: number;
  created_at: string;
}

export type EdoHoldingServiceResult<T> = { success: true; data: T } | { success: false; error: "unavailable" };

export async function insertEdoHolding(
  supabase: SupabaseClient,
  userId: string,
  holding: EdoHoldingInput,
): Promise<EdoHoldingServiceResult<null>> {
  try {
    const { error } = await supabase.from("edo_holdings").insert({
      user_id: userId,
      purchase_date: holding.purchase_date,
      bond_count: holding.bond_count,
    });
    if (!error) return { success: true, data: null };
  } catch {
    console.error("[edo-holdings] insert failed");
    return { success: false, error: "unavailable" };
  }

  console.error("[edo-holdings] insert failed");
  return { success: false, error: "unavailable" };
}

export async function listEdoHoldings(
  supabase: SupabaseClient,
  page: number,
): Promise<EdoHoldingServiceResult<{ rows: EdoHolding[]; hasMore: boolean }>> {
  const offset = (page - 1) * EDO_HOLDINGS_PAGE_SIZE;
  const { data, error } = await supabase
    .from("edo_holdings")
    .select("id, purchase_date, bond_count, created_at")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(offset, offset + EDO_HOLDINGS_PAGE_SIZE);

  if (error) {
    console.error("[edo-holdings] list failed");
    return { success: false, error: "unavailable" };
  }

  const rows = data.slice(0, EDO_HOLDINGS_PAGE_SIZE) as EdoHolding[];
  return {
    success: true,
    data: { rows, hasMore: data.length > EDO_HOLDINGS_PAGE_SIZE },
  };
}
