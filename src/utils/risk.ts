import type { Member } from "../types/member";

// Periods, in days before today
const RECENT_DAYS = 30;
const NEW_MEMBER_DAYS = 60;
const HISTORY_DAYS = 120;

// How far visits must drop, as a fraction of the member's usual visits
const HIGH_RISK_DROP = 0.75;
const MEDIUM_RISK_DROP = 0.4;

type Risk = {
  level: "new" | "low" | "medium" | "high";
  reason: string;
};

export function getRisk(member: Member, today: Date): Risk {
  const joinedDaysAgo = getDaysAgo(member.joinDate, today);
  const visitsDaysAgo = member.visits.map((visit) => getDaysAgo(visit, today));

  // Visits in the recent period: the last 30 days
  const recentVisits = visitsDaysAgo.filter(
    (days) => days >= 0 && days < RECENT_DAYS,
  ).length;

  // Visits in the earlier period: the 90 days before that
  const earlierVisits = visitsDaysAgo.filter(
    (days) => days >= RECENT_DAYS && days < HISTORY_DAYS,
  ).length;

  if (joinedDaysAgo < RECENT_DAYS) {
    return { level: "new", reason: `Joined in the last ${RECENT_DAYS} days` };
  }
  if (recentVisits === 0) {
    return {
      level: "high",
      reason: `No visits in the last ${RECENT_DAYS} days`,
    };
  }
  if (joinedDaysAgo < NEW_MEMBER_DAYS) {
    return {
      level: "new",
      reason: `Joined in the last ${NEW_MEMBER_DAYS} days`,
    };
  }
  if (earlierVisits === 0) {
    return { level: "low", reason: "No earlier visits to compare with" };
  }

  // The earlier period is 90 days, or less if they joined partway through it
  const earlierDays = Math.min(joinedDaysAgo, HISTORY_DAYS) - RECENT_DAYS;
  const usualVisits = (earlierVisits * RECENT_DAYS) / earlierDays;
  const drop = (usualVisits - recentVisits) / usualVisits;
  const dropReason = `Visits dropped from ${Math.round(usualVisits)} to ${recentVisits} a month`;

  if (drop >= HIGH_RISK_DROP) {
    return { level: "high", reason: dropReason };
  }
  if (drop >= MEDIUM_RISK_DROP) {
    return { level: "medium", reason: dropReason };
  }
  return { level: "low", reason: "No big drop in visits" };
}

// Counts calendar days, ignoring the time of day
function getDaysAgo(date: Date, today: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const start = new Date(date).setHours(0, 0, 0, 0);
  const end = new Date(today).setHours(0, 0, 0, 0);
  // Round because a day is 23 or 25 hours long when the clocks change
  return Math.round((end - start) / msPerDay);
}
