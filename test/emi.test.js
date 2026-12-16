import assert from "node:assert/strict";
import test from "node:test";
import { calculateEmi } from "../src/emi.js";

test("calculates a standard fixed-rate EMI and totals", () => {
  const result = calculateEmi(100_000, 12, 1);

  assert.equal(result.months, 12);
  assert.ok(Math.abs(result.monthlyEmi - 8_884.8789) < 0.001);
  assert.ok(Math.abs(result.totalInterest - 6_618.5469) < 0.01);
  assert.ok(Math.abs(result.totalPayment - 106_618.5469) < 0.01);
});

test("handles a zero-interest loan without division errors", () => {
  const result = calculateEmi(1_200, 0, 1);

  assert.equal(result.monthlyEmi, 100);
  assert.equal(result.totalInterest, 0);
  assert.equal(result.totalPayment, 1_200);
});

test("rejects amounts, rates, and tenures outside supported ranges", () => {
  for (const values of [
    [0, 5, 10],
    [1_000_000_000_001, 5, 10],
    [100, -0.1, 10],
    [100, 100.1, 10],
    [100, 5, 0],
    [100, 5, 50.1],
    [Number.NaN, 5, 10],
  ]) {
    assert.throws(() => calculateEmi(...values), RangeError);
  }
});
