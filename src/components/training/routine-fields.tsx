"use client";
import { useState } from "react";

export type ExerciseChoice = { id: string; name: string; measurement: string };
export function RoutineFields({
  exercises,
  initialName = "",
  initialIds = [],
}: {
  exercises: ExerciseChoice[];
  initialName?: string;
  initialIds?: string[];
}) {
  const [ids, setIds] = useState(initialIds);
  const [choice, setChoice] = useState(exercises[0]?.id ?? "");
  function move(index: number, delta: number) {
    setIds((current) => {
      const next = [...current];
      const other = index + delta;
      if (other < 0 || other >= next.length) return current;
      [next[index], next[other]] = [next[other]!, next[index]!];
      return next;
    });
  }
  return (
    <div className="grid gap-4">
      <label className="grid gap-1 font-semibold">
        Routine name
        <input
          className="field"
          name="name"
          required
          maxLength={100}
          defaultValue={initialName}
        />
      </label>
      <ol className="grid gap-2">
        {ids.map((id, index) => (
          <li
            key={`${id}-${index}`}
            className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] p-2"
          >
            <input type="hidden" name="exerciseIds" value={id} />
            <span className="min-w-0 flex-1">
              {index + 1}. {exercises.find((e) => e.id === id)?.name}
            </span>
            <button
              type="button"
              className="btn-secondary"
              aria-label={`Move exercise ${index + 1} up`}
              disabled={index === 0}
              onClick={() => move(index, -1)}
            >
              ↑
            </button>
            <button
              type="button"
              className="btn-secondary"
              aria-label={`Move exercise ${index + 1} down`}
              disabled={index === ids.length - 1}
              onClick={() => move(index, 1)}
            >
              ↓
            </button>
            <button
              type="button"
              className="btn-secondary"
              aria-label={`Remove exercise ${index + 1}`}
              onClick={() => setIds((current) => current.filter((_, i) => i !== index))}
            >
              Remove
            </button>
          </li>
        ))}
      </ol>
      <label className="grid gap-1 font-semibold">
        Choose exercise
        <select
          className="field"
          value={choice}
          onChange={(e) => setChoice(e.target.value)}
        >
          <option value="">Choose an exercise</option>
          {exercises.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name} · {e.measurement.toLowerCase()}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className="btn-secondary"
        disabled={!choice}
        onClick={() => setIds((current) => [...current, choice])}
      >
        Add exercise
      </button>
      {!exercises.length && (
        <p className="muted">Create an exercise first, then add it to your routine.</p>
      )}
      <p className="muted text-sm">
        Exercises follow this order. A routine needs an exercise before starting a
        workout.
      </p>
    </div>
  );
}
