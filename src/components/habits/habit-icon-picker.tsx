"use client";

import { useMemo, useRef, useState } from "react";
import { Check, Search } from "lucide-react";
import { HabitIcon, habitIconOptions } from "@/components/habits/habit-icons";

export function HabitIconPicker({ defaultValue = "" }: { defaultValue?: string }) {
  const [selected, setSelected] = useState(defaultValue);
  const [query, setQuery] = useState("");
  const details = useRef<HTMLDetailsElement>(null);
  const filteredIcons = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return habitIconOptions;

    return habitIconOptions.filter((option) =>
      `${option.label} ${option.keywords}`.toLowerCase().includes(value),
    );
  }, [query]);

  function chooseIcon(name: string) {
    setSelected(name);
    if (details.current) details.current.open = false;
  }

  const selectedLabel = habitIconOptions.find(
    (option) => option.name === selected,
  )?.label;

  return (
    <div className="grid gap-1.5 text-sm font-semibold text-slate-800 sm:col-span-2">
      <span>Icon (optional)</span>
      <input type="hidden" name="icon" value={selected} />
      <details
        ref={details}
        className="group [&_summary::-webkit-details-marker]:hidden"
      >
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-xl border border-slate-300 bg-white px-3 font-normal hover:border-slate-400">
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-[var(--surface-subtle)] text-[var(--accent)]">
            {selected ? <HabitIcon name={selected} size={18} /> : <span>+</span>}
          </span>
          <span className={selected ? "text-slate-900" : "text-slate-500"}>
            {selected ? (selectedLabel ?? selected) : "Choose an icon"}
          </span>
        </summary>
        <div
          aria-label="Choose a habit icon"
          className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-white p-3 shadow-sm"
          data-habit-icon-panel
          role="group"
        >
          <div className="flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 px-3 focus-within:border-[var(--accent)]">
            <Search aria-hidden="true" className="text-slate-500" size={17} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search icons"
              aria-label="Search icons"
              className="min-w-0 flex-1 border-0 py-2 font-normal outline-none"
            />
          </div>
          <div className="mt-3 grid max-h-64 grid-cols-5 gap-1 overflow-y-auto pr-1 min-[400px]:grid-cols-6 sm:grid-cols-8">
            <button
              type="button"
              onClick={() => chooseIcon("")}
              aria-label="Use no icon"
              aria-pressed={!selected}
              className="relative grid size-10 place-items-center rounded-lg text-slate-500 hover:bg-[var(--surface-subtle)]"
            >
              <span aria-hidden="true">—</span>
              {!selected && (
                <Check className="absolute right-0.5 bottom-0.5" size={12} />
              )}
            </button>
            {filteredIcons.map((option) => (
              <button
                key={option.name}
                type="button"
                title={option.label}
                aria-label={`Use ${option.label} icon`}
                aria-pressed={selected === option.name}
                data-habit-icon-option
                onClick={() => chooseIcon(option.name)}
                className="relative grid size-10 place-items-center rounded-lg text-slate-700 hover:bg-[var(--surface-subtle)] aria-pressed:bg-[var(--accent-soft)] aria-pressed:text-[var(--accent)]"
              >
                <option.icon aria-hidden="true" size={20} />
                {selected === option.name && (
                  <Check className="absolute right-0.5 bottom-0.5" size={12} />
                )}
              </button>
            ))}
          </div>
          {filteredIcons.length === 0 && (
            <p className="py-8 text-center text-sm font-normal text-slate-500">
              No icons match “{query}”.
            </p>
          )}
        </div>
      </details>
    </div>
  );
}
