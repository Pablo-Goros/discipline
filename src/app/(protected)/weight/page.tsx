import Link from "next/link";
import { Plus, Scale, Target, TrendingDown } from "lucide-react";
import {
  createWeightEntry,
  deleteWeightEntry,
  updateWeightEntry,
  updateWeightGoal,
} from "@/app/actions/weight";
import { WeightChart } from "@/components/weight/weight-chart";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";
import { localCalendarDate } from "@/lib/timezone";
import {
  entryChanges,
  inclusiveAverage,
  rangeStart,
  rollingAverages,
  weeklyAverages,
} from "@/lib/weight";

const ranges = ["3m", "6m", "1y", "all"] as const;
type Range = (typeof ranges)[number];
const fmt = (value: number | null) => (value === null ? "—" : `${value.toFixed(2)} kg`);

export default async function WeightPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const user = await requireOnboardedUser();
  const today = localCalendarDate(user.timezone!);
  const requested = (await searchParams).range;
  const range: Range = ranges.includes(requested as Range)
    ? (requested as Range)
    : "6m";
  const [records, profile] = await Promise.all([
    prisma.weightEntry.findMany({
      where: {
        userId: user.id,
        recordedOn: { lte: new Date(`${today}T00:00:00.000Z`) },
      },
      orderBy: { recordedOn: "asc" },
    }),
    prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { weightGoalKg: true },
    }),
  ]);
  const entries = records.map((entry) => ({
    id: entry.id,
    recordedOn: entry.recordedOn.toISOString().slice(0, 10),
    weightKg: Number(entry.weightKg),
    notes: entry.notes,
  }));
  const points = entries.map(({ recordedOn, weightKg }) => ({ recordedOn, weightKg }));
  const latest = entries.at(-1) ?? null;
  const goal = profile.weightGoalKg ? Number(profile.weightGoalKg) : null;
  const start = rangeStart(today, range);
  const chart = rollingAverages(points).filter(
    (entry) => !start || entry.recordedOn >= start,
  );
  const recent = entryChanges(points)
    .map((point) => ({
      ...point,
      ...entries.find((entry) => entry.recordedOn === point.recordedOn)!,
    }))
    .reverse()
    .slice(0, 12);
  const weeks = weeklyAverages(points, today);
  const todayEntry = entries.find((entry) => entry.recordedOn === today);

  return (
    <main className="page-shell">
      <div className="page-inner space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display-title">Weight</h1>
            <p className="mt-1 text-[1.65rem] font-[var(--font-serif)] text-[var(--muted)]">
              Track your trend
            </p>
          </div>
          <a href="#new-entry" className="btn-primary">
            <Plus size={20} />
            {todayEntry ? "Edit today’s entry" : "Add weight"}
          </a>
        </header>
        <section className="grid gap-3 sm:grid-cols-3" aria-label="Weight summary">
          {[
            {
              label: "Current",
              value: latest ? fmt(latest.weightKg) : "No entries",
              icon: Scale,
            },
            {
              label: "7-day average",
              value: fmt(inclusiveAverage(points, today, 7)),
              icon: TrendingDown,
            },
            { label: "Goal", value: fmt(goal), icon: Target },
          ].map(({ label, value, icon: Icon }) => (
            <article key={label} className="surface-card p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--muted)]">
                <Icon size={20} />
                {label}
              </div>
              <p className="mt-3 text-2xl font-semibold">{value}</p>
            </article>
          ))}
        </section>
        <section className="surface-card p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Progress</h2>
              <p className="muted text-sm">
                Daily measurements and rolling seven-day average
              </p>
            </div>
            <nav
              aria-label="Chart range"
              className="flex gap-1 rounded-xl bg-[var(--surface-subtle)] p-1"
            >
              {ranges.map((item) => (
                <Link
                  key={item}
                  href={`/weight?range=${item}`}
                  aria-current={range === item ? "page" : undefined}
                  className={`grid min-h-11 place-items-center rounded-lg px-3 text-sm font-semibold ${range === item ? "bg-white text-[var(--accent)] shadow-sm" : "text-[var(--muted)]"}`}
                >
                  {item === "all" ? "All" : item.toUpperCase()}
                </Link>
              ))}
            </nav>
          </div>
          <div className="mt-6">
            <WeightChart data={chart} goal={goal} />
          </div>
          <details className="mt-4">
            <summary className="cursor-pointer font-semibold text-[var(--accent)]">
              View chart data as a table
            </summary>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="p-2">Date</th>
                    <th className="p-2">Weight</th>
                    <th className="p-2">7-day average</th>
                  </tr>
                </thead>
                <tbody>
                  {chart.map((point) => (
                    <tr
                      key={point.recordedOn}
                      className="border-b border-[var(--border)]"
                    >
                      <td className="p-2">{point.recordedOn}</td>
                      <td className="p-2">{fmt(point.weightKg)}</td>
                      <td className="p-2">{fmt(point.rollingAverage)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>
        <div className="grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
          <section className="surface-card p-4 sm:p-6">
            <h2 className="text-xl font-semibold">Recent entries</h2>
            {recent.length ? (
              <div className="mt-4 divide-y divide-[var(--border)]">
                {recent.map((entry) => (
                  <article key={entry.id} className="py-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold">
                          {fmt(entry.weightKg)}{" "}
                          <span
                            className={`ml-2 text-sm ${entry.change !== null && entry.change <= 0 ? "text-[var(--success)]" : "text-[var(--muted)]"}`}
                          >
                            {entry.change === null
                              ? ""
                              : `${entry.change > 0 ? "+" : ""}${entry.change.toFixed(2)} kg`}
                          </span>
                        </p>
                        <p className="text-sm text-[var(--muted)]">
                          {entry.recordedOn}
                          {entry.notes ? ` · ${entry.notes}` : ""}
                        </p>
                      </div>
                      <details>
                        <summary className="cursor-pointer rounded-lg px-3 py-2 font-semibold text-[var(--accent)]">
                          Edit
                        </summary>
                        <form
                          action={updateWeightEntry}
                          className="mt-3 grid gap-3 sm:grid-cols-2"
                        >
                          <input type="hidden" name="id" value={entry.id} />
                          <input
                            className="field"
                            type="date"
                            name="recordedOn"
                            max={today}
                            required
                            defaultValue={entry.recordedOn}
                          />
                          <input
                            className="field"
                            type="number"
                            name="weightKg"
                            min="0.01"
                            max="1000"
                            step="0.01"
                            required
                            defaultValue={entry.weightKg}
                          />
                          <input
                            className="field sm:col-span-2"
                            name="notes"
                            maxLength={500}
                            defaultValue={entry.notes ?? ""}
                            placeholder="Optional note"
                          />
                          <button className="btn-primary">Save</button>
                        </form>
                        <form action={deleteWeightEntry} className="mt-2">
                          <input type="hidden" name="id" value={entry.id} />
                          <button className="min-h-11 text-sm font-semibold text-[var(--danger)]">
                            Delete entry
                          </button>
                        </form>
                      </details>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-6 rounded-xl border border-dashed border-[var(--border)] p-8 text-center text-[var(--muted)]">
                No weight entries yet.
              </p>
            )}
          </section>
          <div className="space-y-6">
            <section id="new-entry" className="surface-card scroll-mt-24 p-5">
              <h2 className="text-xl font-semibold">
                {todayEntry ? "Edit today’s entry" : "New entry"}
              </h2>
              <form
                action={todayEntry ? updateWeightEntry : createWeightEntry}
                className="mt-4 grid gap-3"
              >
                {todayEntry && <input type="hidden" name="id" value={todayEntry.id} />}
                <label className="grid gap-1 text-sm font-semibold">
                  Date
                  <input
                    className="field"
                    type="date"
                    name="recordedOn"
                    max={today}
                    required
                    defaultValue={todayEntry?.recordedOn ?? today}
                  />
                </label>
                <label className="grid gap-1 text-sm font-semibold">
                  Weight (kg)
                  <input
                    className="field"
                    type="number"
                    name="weightKg"
                    min="0.01"
                    max="1000"
                    step="0.01"
                    required
                    defaultValue={todayEntry?.weightKg}
                  />
                </label>
                <label className="grid gap-1 text-sm font-semibold">
                  Notes
                  <textarea
                    className="field min-h-24"
                    name="notes"
                    maxLength={500}
                    defaultValue={todayEntry?.notes ?? ""}
                  />
                </label>
                <button className="btn-primary">
                  {todayEntry ? "Save today’s entry" : "Add entry"}
                </button>
              </form>
            </section>
            <section className="surface-card p-5">
              <h2 className="text-xl font-semibold">Goal</h2>
              <form action={updateWeightGoal} className="mt-4 flex gap-2">
                <input
                  className="field"
                  aria-label="Weight goal in kilograms"
                  type="number"
                  name="weightGoalKg"
                  min="0.01"
                  max="1000"
                  step="0.01"
                  defaultValue={goal ?? ""}
                  placeholder="No goal"
                />
                <button className="btn-secondary">Save</button>
              </form>
            </section>
            <section className="surface-card p-5">
              <h2 className="text-xl font-semibold">Weekly averages</h2>
              <ul className="mt-3 divide-y divide-[var(--border)] text-sm">
                {weeks.map((week) => (
                  <li key={week.weekOf} className="flex justify-between py-2">
                    <span>Week of {week.weekOf}</span>
                    <strong>{fmt(week.average)}</strong>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
