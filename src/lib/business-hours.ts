const hour = 3_600_000;
const day = 24 * hour;
const offset = 7 * hour;
const open = 8 * hour;
const close = 17.5 * hour;

// SM-LAB works Saturdays. Keep the annual holiday list in Vietnam local dates.
// Update Tet, Hung Kings' Day, National Day's adjacent day and days off in lieu annually.
const closures = new Set([
  "2026-02-16", "2026-02-17", "2026-02-18", "2026-02-19", "2026-02-20",
  "2026-04-26", "2026-04-27", "2026-09-01",
  "2027-02-04", "2027-02-05", "2027-02-06", "2027-02-07", "2027-02-08",
  "2027-02-09", "2027-02-10", "2027-04-16", "2027-09-03",
]);
const annual = new Set(["01-01", "04-30", "05-01", "09-02"]);

function isClosed(midnight: number) {
  const date = new Date(midnight);
  if (date.getUTCDay() === 0) return true;
  const iso = date.toISOString().slice(0, 10);
  const monthDay = iso.slice(5);
  return closures.has(iso) || annual.has(monthDay) ||
    (iso >= "2026-11-24" && monthDay === "11-24");
}

export function calculateResponseDeadline(createdAt: Date, priority: string): Date {
  const local = createdAt.getTime() + offset;
  if (!Number.isFinite(local)) throw new RangeError("Thời điểm tiếp nhận không hợp lệ");
  let remaining = priority === "HIGH" ? 8 * hour : close - open;
  let midnight = Math.floor(local / day) * day;
  while (remaining > 0) {
    const start = Math.max(local, midnight + open);
    if (!isClosed(midnight) && start < midnight + close) {
      const available = midnight + close - start;
      if (remaining <= available) return new Date(start + remaining - offset);
      remaining -= available;
    }
    midnight += day;
  }
  throw new RangeError("Không tính được hạn phản hồi");
}

export function deadlineMs(lead: {
  createdAt: Date | string;
  responseDeadlineAt?: Date | string | null;
  priority?: string;
}) {
  return lead.responseDeadlineAt
    ? new Date(lead.responseDeadlineAt).getTime()
    : calculateResponseDeadline(new Date(lead.createdAt), lead.priority ?? "MEDIUM").getTime();
}

