import { describe, it, expect } from "vitest";
import { rotationIndexFor, type Rotation } from "./rotation";

const rotation: Rotation = {
  numDays: 4,
  titles: ["Day A", "Day B", "Day C", "Day D"],
  businessWeek: true,
  anchorDate: "2026-03-02", // a Monday
  perDay: [
    { status: "blue",  start: "09:00", end: "17:00" },
    { status: "blue",  start: "09:00", end: "17:00" },
    { status: "blue",  start: "09:00", end: "17:00" },
    { status: "blue",  start: "09:00", end: "17:00" },
  ],
};

describe("rotationIndexFor", () => {
  it("Tuesday after a Monday anchor lands on Day B", () => {
    expect(rotationIndexFor("2026-03-03", rotation, [])).toBe(1);
  });

  it("Wednesday snow day makes Thursday Day C instead of Day D", () => {
    // Normal: Mon=A(0) Tue=B(1) Wed=C(2) Thu=D(3)
    // Skip Wed: Mon=A(0) Tue=B(1) [Wed skipped] Thu=C(2)
    expect(rotationIndexFor("2026-03-05", rotation, ["2026-03-04"])).toBe(2);
  });

  it("Removing the skip from the list makes Thursday Day D again", () => {
    // Undo = empty skip list = back to normal rotation
    expect(rotationIndexFor("2026-03-05", rotation, [])).toBe(3);
  });

  it("Weekend date returns null in business-week mode", () => {
    expect(rotationIndexFor("2026-03-07", rotation, [])).toBeNull(); // Sat
    expect(rotationIndexFor("2026-03-08", rotation, [])).toBeNull(); // Sun
  });
});