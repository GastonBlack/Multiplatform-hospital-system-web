import assert from "node:assert/strict";
import { test } from "node:test";
import { bookingWindow, byStartTime, hospitalDate, hospitalTime, hospitalTimestamp, isHospitalDate } from "../src/lib/hospital-time";

test("booking window uses Montevideo dates and clamps the last day after six calendar months", () => {
  assert.deepEqual(bookingWindow(new Date("2026-09-01T01:00:00Z")), {
    today: "2026-08-31",
    lastDate: "2027-02-28",
  });
  assert.equal(bookingWindow(new Date("2027-08-31T18:00:00Z")).lastDate, "2028-02-29");
  assert.equal(bookingWindow(new Date("2026-12-16T18:00:00Z")).lastDate, "2027-06-16");
});

test("hospital dates and display hours follow Montevideo across UTC midnight", () => {
  assert.equal(hospitalDate(new Date("2026-12-22T01:30:00Z")), "2026-12-21");
  assert.equal(hospitalTime("2026-12-22T01:30:00Z"), "22:30");
});

test("availability keeps wall time and sends an explicit offset", () => {
  assert.equal(hospitalTimestamp("2026-12-21", "09:30"), "2026-12-21T09:30:00-03:00");
  assert.equal(hospitalTimestamp("2026-12-21", "18:01"), null);
  assert.equal(hospitalTimestamp("2026-02-30", "09:30"), null);
  assert.equal(isHospitalDate("2028-02-29"), true);
});

test("agenda entries sort by instant across offsets", () => {
  const slots = [{ startTime: "2026-12-21T12:00:00Z" }, { startTime: "2026-12-21T08:30:00-03:00" }];
  assert.equal(slots.sort(byStartTime)[0].startTime, "2026-12-21T08:30:00-03:00");
});
