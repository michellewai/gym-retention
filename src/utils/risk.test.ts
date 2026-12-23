import { describe, expect, test } from "vitest";
import type { Member } from "../types/member";
import { getRisk } from "./risk";

const today = new Date("2026-12-23T12:00:00");

function dateDaysAgo(days: number): Date {
  const date = new Date(today);
  date.setDate(date.getDate() - days);
  return date;
}

// Builds a member from day counts, so each test shows only what matters to it
function makeMember(joinedDaysAgo: number, visitsDaysAgo: number[]): Member {
  return {
    id: "1",
    firstName: "Test",
    lastName: "Member",
    membershipType: "monthly",
    joinDate: dateDaysAgo(joinedDaysAgo),
    renewalDate: dateDaysAgo(-14),
    visits: visitsDaysAgo.map(dateDaysAgo),
  };
}

// visitsFrom(3, 10) is three visits on different days: 10, 11 and 12 days ago
function visitsFrom(count: number, firstDay: number): number[] {
  return Array.from({ length: count }, (_, index) => firstDay + index);
}

describe("getRisk", () => {
  describe("new members", () => {
    test("a member who joined 29 days ago is New, even with no visits", () => {
      const member = makeMember(29, []);

      expect(getRisk(member, today)).toEqual({
        level: "new",
        reason: "Joined in the last 30 days",
      });
    });

    test("a member who joined 59 days ago and visited recently is New", () => {
      const member = makeMember(59, [5]);

      expect(getRisk(member, today)).toEqual({
        level: "new",
        reason: "Joined in the last 60 days",
      });
    });

    test("a member who joined 60 days ago is compared with their usual visits", () => {
      const member = makeMember(60, [5, ...visitsFrom(4, 45)]);

      expect(getRisk(member, today).level).toBe("high");
    });
  });

  describe("no recent visits", () => {
    test("a member who joined 30 days ago and never visited is High", () => {
      const member = makeMember(30, []);

      expect(getRisk(member, today)).toEqual({
        level: "high",
        reason: "No visits in the last 30 days",
      });
    });

    test("a member who joined 45 days ago with no recent visits is High, not New", () => {
      const member = makeMember(45, [40]);

      expect(getRisk(member, today).level).toBe("high");
    });

    test("a last visit 30 days ago is not recent", () => {
      const member = makeMember(200, [30]);

      expect(getRisk(member, today).reason).toBe(
        "No visits in the last 30 days",
      );
    });

    test("a last visit 29 days ago is recent", () => {
      const member = makeMember(200, [29]);

      expect(getRisk(member, today).level).toBe("low");
    });
  });

  describe("drop in visits", () => {
    test("a member whose visits are down exactly 75% is High", () => {
      // 24 visits in 90 days is 8 a month
      const member = makeMember(200, [
        ...visitsFrom(2, 10),
        ...visitsFrom(24, 40),
      ]);

      expect(getRisk(member, today)).toEqual({
        level: "high",
        reason: "Visits dropped from 8 to 2 a month",
      });
    });

    test("a member whose visits are down just under 75% is Medium", () => {
      // 35 visits in 90 days is 11.7 a month, so 3 is down 74%
      const member = makeMember(200, [
        ...visitsFrom(3, 10),
        ...visitsFrom(35, 40),
      ]);

      expect(getRisk(member, today).level).toBe("medium");
    });

    test("a member whose visits are down exactly 40% is Medium", () => {
      // 15 visits in 90 days is 5 a month
      const member = makeMember(200, [
        ...visitsFrom(3, 10),
        ...visitsFrom(15, 40),
      ]);

      expect(getRisk(member, today)).toEqual({
        level: "medium",
        reason: "Visits dropped from 5 to 3 a month",
      });
    });

    test("a member whose visits are down just under 40% is Low", () => {
      // 24 visits in 90 days is 8 a month, so 5 is down 37.5%
      const member = makeMember(200, [
        ...visitsFrom(5, 10),
        ...visitsFrom(24, 40),
      ]);

      expect(getRisk(member, today)).toEqual({
        level: "low",
        reason: "No big drop in visits",
      });
    });

    test("a member who visits more than usual is Low", () => {
      const member = makeMember(200, [
        ...visitsFrom(8, 10),
        ...visitsFrom(12, 40),
      ]);

      expect(getRisk(member, today).level).toBe("low");
    });
  });

  describe("earlier visits", () => {
    test("a member with recent visits but no earlier ones is Low", () => {
      const member = makeMember(200, [5]);

      expect(getRisk(member, today)).toEqual({
        level: "low",
        reason: "No earlier visits to compare with",
      });
    });

    test("a visit 30 days ago counts as earlier", () => {
      const member = makeMember(200, [5, 30]);

      expect(getRisk(member, today).reason).toBe("No big drop in visits");
    });

    test("a visit 119 days ago counts as earlier", () => {
      const member = makeMember(200, [5, 119]);

      expect(getRisk(member, today).reason).toBe("No big drop in visits");
    });

    test("a visit 120 days ago is ignored", () => {
      const member = makeMember(200, [5, 120]);

      expect(getRisk(member, today).reason).toBe(
        "No earlier visits to compare with",
      );
    });

    test("the average only covers days since the member joined", () => {
      // 6 visits in 45 days is 4 a month. Over 90 days it would be 2 a month,
      // which would make this member Medium.
      const member = makeMember(75, [5, ...visitsFrom(6, 60)]);

      expect(getRisk(member, today).level).toBe("high");
    });
  });

  test("visits dated in the future are ignored", () => {
    const member = makeMember(200, [-1]);

    expect(getRisk(member, today).reason).toBe("No visits in the last 30 days");
  });

  test("the order of visits doesn't matter", () => {
    const newestFirst = makeMember(200, [5, 10, 40, 50, 60, 70, 80, 90]);
    const jumbled = makeMember(200, [70, 5, 90, 40, 10, 60, 80, 50]);

    expect(getRisk(jumbled, today)).toEqual(getRisk(newestFirst, today));
  });

  test("the time of day doesn't matter", () => {
    // 30 calendar days apart, but only just over 29 lots of 24 hours
    const earlyToday = new Date("2026-12-23T00:01:00");
    const member = {
      ...makeMember(30, []),
      joinDate: new Date("2026-11-23T23:59:00"),
    };

    expect(getRisk(member, earlyToday).level).toBe("high");
  });
});
