import type { Member } from "../types/member";

const today = new Date();

// Dates are counted in days from today, so each member's risk level stays the
// same whenever the app is opened.
export const members: Member[] = [
  // Steady: about 4 visits a month, before and now
  {
    id: "1",
    firstName: "Alice",
    lastName: "Smith",
    membershipType: "monthly",
    joinDate: daysFromToday(today, -200),
    renewalDate: daysFromToday(today, 14),
    visits: [
      // last 30 days
      -2, -5, -9, -12,
      // the 90 days before that
      -35, -41, -48, -56, -63, -70, -78, -85, -92, -99, -107, -114,
      // older
      -130, -145, -160, -175, -190, -200,
    ].map((days) => daysFromToday(today, days)),
  },
  // Drifting away: from about 6 visits a month to 1
  {
    id: "2",
    firstName: "John",
    lastName: "Doe",
    membershipType: "annual",
    joinDate: daysFromToday(today, -100),
    renewalDate: daysFromToday(today, 265),
    visits: [
      // last 30 days
      -26,
      // before that, back to the day they joined
      -34, -38, -43, -47, -52, -57, -61, -66, -71, -75, -80, -86, -91, -95,
      -100,
    ].map((days) => daysFromToday(today, days)),
  },
  // Slowing down: from 6 visits a month to 3, and renewing soon
  {
    id: "3",
    firstName: "Maya",
    lastName: "Chen",
    membershipType: "annual",
    joinDate: daysFromToday(today, -340),
    renewalDate: daysFromToday(today, 25),
    visits: [
      // last 30 days
      -6, -15, -24,
      // the 90 days before that
      -35, -39, -44, -48, -53, -58, -62, -67, -72, -76, -81, -86, -90, -95,
      -100, -104, -109, -114,
      // older
      -135, -160, -190, -220, -255, -290, -320, -340,
    ].map((days) => daysFromToday(today, days)),
  },
  // Just joined: too new to compare
  {
    id: "4",
    firstName: "Sam",
    lastName: "Rivera",
    membershipType: "monthly",
    joinDate: daysFromToday(today, -12),
    renewalDate: daysFromToday(today, 18),
    visits: [-2, -5, -9, -12].map((days) => daysFromToday(today, days)),
  },
];

function daysFromToday(today: Date, days: number, hour = 18): Date {
  const date = new Date(today);
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0); // hr, min, s, ms
  return date;
}
