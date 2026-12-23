import assert from "node:assert/strict";
import test from "node:test";
import { getWarsawCalendarDate, validateEdoHoldingInput } from "./edo-holding-input.ts";

const fixedClock = new Date("2026-12-23T23:30:00.000Z");

void test("Warsaw calendar date accepts today across the UTC day boundary", () => {
  assert.equal(getWarsawCalendarDate(fixedClock), "2026-12-24");
  assert.deepEqual(validateEdoHoldingInput({ purchase_date: "2026-12-24", bond_count: "1" }, fixedClock), {
    success: true,
    data: { purchase_date: "2026-12-24", bond_count: 1 },
  });
});

void test("rejects impossible and future purchase dates", () => {
  for (const purchase_date of ["2025-02-29", "2026-04-31", "0000-01-01", "2026-12-25"]) {
    const result = validateEdoHoldingInput({ purchase_date, bond_count: "1" }, fixedClock);
    assert.equal(result.success, false, `${purchase_date} should be rejected`);
    assert.ok(result.errors.purchase_date);
  }
});

void test("accepts supported bond count boundaries", () => {
  for (const bond_count of ["1", "2147483647"]) {
    const result = validateEdoHoldingInput({ purchase_date: "2026-12-24", bond_count }, fixedClock);
    assert.equal(result.success, true, `${bond_count} should be accepted`);
  }
});

void test("rejects missing, fractional, zero, and overflowing bond counts", () => {
  for (const bond_count of [undefined, "", "1.5", "0", "2147483648"]) {
    const result = validateEdoHoldingInput({ purchase_date: "2026-12-24", bond_count }, fixedClock);
    assert.equal(result.success, false, `${String(bond_count)} should be rejected`);
    assert.ok(result.errors.bond_count);
  }
});

void test("rejects missing purchase dates", () => {
  const result = validateEdoHoldingInput({ bond_count: "1" }, fixedClock);
  assert.equal(result.success, false);
  assert.equal(result.errors.purchase_date, "Enter a purchase date.");
});
