"use client";

import { useState } from "react";
import { HabitIconPicker } from "@/components/habits/habit-icon-picker";

type ScheduleKind = "DAILY" | "WEEKLY" | "MONTHLY";

type HabitFieldsProps = {
  habit?: {
    name: string;
    icon: string | null;
    scheduleKind: ScheduleKind;
    weekdays: number[];
    dayOfMonth: number | null;
  };
};

const days = [
  [1, "Mon"],
  [2, "Tue"],
  [3, "Wed"],
  [4, "Thu"],
  [5, "Fri"],
  [6, "Sat"],
  [7, "Sun"],
] as const;

export function HabitFields({ habit }: HabitFieldsProps) {
  const [scheduleKind, setScheduleKind] = useState<ScheduleKind>(
    habit?.scheduleKind ?? "DAILY",
  );

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
        Habit name
        <input
          name="name"
          required
          maxLength={100}
          defaultValue={habit?.name}
          placeholder="Read for 20 minutes"
          className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 font-normal"
        />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
        Schedule
        <select
          name="scheduleKind"
          value={scheduleKind}
          onChange={(event) => setScheduleKind(event.target.value as ScheduleKind)}
          className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 font-normal"
        >
          <option value="DAILY">Every day</option>
          <option value="WEEKLY">Selected weekdays</option>
          <option value="MONTHLY">Day of the month</option>
        </select>
      </label>
      <HabitIconPicker defaultValue={habit?.icon ?? ""} />
      {scheduleKind === "MONTHLY" && (
        <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
          Day of the month
          <input
            name="dayOfMonth"
            type="number"
            min="1"
            max="31"
            required
            defaultValue={habit?.dayOfMonth ?? ""}
            placeholder="1–31"
            className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 font-normal"
          />
        </label>
      )}
      {scheduleKind === "WEEKLY" && (
        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-semibold text-slate-800">Weekdays</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {days.map(([value, label]) => (
              <label
                key={value}
                className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 has-[:checked]:border-[var(--accent)] has-[:checked]:bg-[var(--accent-soft)]"
              >
                <input
                  name="weekdays"
                  type="checkbox"
                  value={value}
                  defaultChecked={habit?.weekdays.includes(value)}
                  className="mr-1.5"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}
