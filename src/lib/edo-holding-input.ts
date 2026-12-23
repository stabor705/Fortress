import { z } from "zod";

const MAX_BOND_COUNT = 2_147_483_647;

export interface EdoHoldingInput {
  purchase_date: string;
  bond_count: number;
}

export interface EdoHoldingInputErrors {
  purchase_date?: string;
  bond_count?: string;
}

export type EdoHoldingInputResult =
  { success: true; data: EdoHoldingInput } | { success: false; errors: EdoHoldingInputErrors };

export function getWarsawCalendarDate(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Warsaw",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";

  return `${part("year")}-${part("month")}-${part("day")}`;
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  if (year < 1 || year > 9999 || month < 1 || month > 12) return false;

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const maximumDay = daysInMonth[month - 1];

  return day >= 1 && day <= maximumDay;
}

export function validateEdoHoldingInput(
  input: { purchase_date?: unknown; bond_count?: unknown },
  now: Date = new Date(),
): EdoHoldingInputResult {
  const todayInWarsaw = getWarsawCalendarDate(now);
  const schema = z.object({
    purchase_date: z
      .string()
      .min(1, "Enter a purchase date.")
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid calendar date (YYYY-MM-DD).")
      .refine(isCalendarDate, "Enter a valid calendar date (YYYY-MM-DD).")
      .refine((value) => value <= todayInWarsaw, "Purchase date cannot be later than today in Warsaw."),
    bond_count: z
      .string()
      .min(1, "Enter the number of bonds.")
      .regex(/^\d+$/, "Enter a whole number from 1 to 2147483647.")
      .refine((value) => {
        const count = Number(value);
        return Number.isInteger(count) && count >= 1 && count <= MAX_BOND_COUNT;
      }, "Enter a whole number from 1 to 2147483647.")
      .transform(Number),
  });
  const parsed = schema.safeParse({
    purchase_date: typeof input.purchase_date === "string" ? input.purchase_date : "",
    bond_count: typeof input.bond_count === "string" ? input.bond_count : "",
  });

  if (parsed.success) return { success: true, data: parsed.data };

  const errors: EdoHoldingInputErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0];
    if (field === "purchase_date" && !errors.purchase_date) errors.purchase_date = issue.message;
    if (field === "bond_count" && !errors.bond_count) errors.bond_count = issue.message;
  }

  return { success: false, errors };
}
