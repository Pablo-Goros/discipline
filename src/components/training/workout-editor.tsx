"use client";

import {
  PreviousExerciseResults,
  type ExerciseReference,
} from "@/components/training/previous-exercise-results";

import { useEffect, useRef, useState } from "react";
import {
  finishWorkout,
  correctCompletedWorkout,
  readCompletedWorkout,
  readWorkoutDraft,
  saveWorkoutDraft,
} from "@/app/actions/workouts";
import { useRouter } from "next/navigation";
import {
  workoutChangesSchema,
  completedWorkoutChangesSchema,
  type WorkoutEditorData,
} from "@/lib/training";

export function WorkoutEditor({
  initial,
  today,
  mode = "draft",
  references = {},
}: {
  initial: WorkoutEditorData;
  today: string;
  mode?: "draft" | "completed";
  references?: Record<string, ExerciseReference>;
}) {
  const router = useRouter();
  const [finishing, setFinishing] = useState(false);
  const [data, setData] = useState(initial);
  const [revision, setRevision] = useState(initial.revision);
  const [status, setStatus] = useState("Saved");
  const [message, setMessage] = useState("");
  const [conflict, setConflict] = useState<WorkoutEditorData | null>(null);
  const inFlight = useRef(false);
  const sequence = useRef(0);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  function edit(next: WorkoutEditorData) {
    sequence.current += 1;
    setData(next);
    if (!conflict && status !== "Unavailable") setStatus("Unsaved changes");
  }

  useEffect(() => {
    if (initial.revision <= revision || inFlight.current) return;
    const timer = setTimeout(() => {
      if (status === "Saved") {
        setData(initial);
        setRevision(initial.revision);
      } else {
        setConflict(initial);
        setStatus("Conflict");
        setMessage("Another device saved changes. Your unsaved values remain below.");
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [initial, revision, status]);

  useEffect(() => {
    if (inFlight.current || conflict || status !== "Unsaved changes") return;
    const timer = setTimeout(async () => {
      const parsed = (
        mode === "completed" ? completedWorkoutChangesSchema : workoutChangesSchema
      ).safeParse(data);
      if (!parsed.success || !data.trainingOn || data.trainingOn > today) {
        setStatus("Validation needed");
        setMessage(
          parsed.success
            ? "Choose a real training date no later than today."
            : (parsed.error.issues[0]?.message ?? "Complete each set or remove it."),
        );
        return;
      }
      if (inFlight.current) return;
      inFlight.current = true;
      const savedSequence = sequence.current;
      setStatus("Saving");
      setMessage("");
      try {
        const result = await (
          mode === "completed" ? correctCompletedWorkout : saveWorkoutDraft
        )(data.id, revision, data);
        if (!mounted.current) return;
        if (result.status === "saved") {
          setRevision(result.workout.revision);
          setStatus(sequence.current === savedSequence ? "Saved" : "Unsaved changes");
        } else if (result.status === "conflict") {
          setConflict(result.workout);
          setStatus("Conflict");
          setMessage(
            "Another device saved changes. Compare the saved version before reconciling your unsaved values.",
          );
        } else {
          setStatus(
            result.status === "unavailable"
              ? "Unavailable"
              : result.status === "invalid"
                ? "Validation needed"
                : "Save failed",
          );
          setMessage(result.message);
        }
      } catch {
        if (mounted.current) {
          setStatus("Save failed");
          setMessage(
            "Unable to save. Your unsaved values remain below. Retry when connected.",
          );
        }
      } finally {
        inFlight.current = false;
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [data, revision, status, conflict, today, mode]);

  useEffect(() => {
    function beforeUnload(event: BeforeUnloadEvent) {
      if (status !== "Saved") event.preventDefault();
    }
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [status]);

  async function checkSaved() {
    try {
      const result = await (
        mode === "completed" ? readCompletedWorkout : readWorkoutDraft
      )(data.id);
      if (result.status === "saved" || result.status === "conflict") {
        setConflict(result.workout);
        setStatus("Conflict");
        setMessage("Current saved version loaded. Your unsaved values remain below.");
      } else {
        setMessage(result.message);
        if (result.status === "unavailable") setStatus("Unavailable");
      }
    } catch {
      setMessage("Unable to load saved values. Your unsaved values remain below.");
    }
  }

  async function finish() {
    if (status !== "Saved" || inFlight.current || finishing || conflict) return;
    setFinishing(true);
    setMessage("");
    try {
      const result = await finishWorkout(data.id, revision);
      if (result.status === "completed") {
        router.refresh();
        return;
      }
      if (result.status === "conflict") {
        setConflict(result.workout);
        setStatus("Conflict");
        setMessage(
          "Another device changed this workout. Reconcile the saved version before finishing.",
        );
      } else if (result.status !== "saved") {
        setMessage(result.message);
        if (result.status === "unavailable") setStatus("Unavailable");
      }
    } catch {
      setMessage(
        "Unable to finish. Retry when connected; your saved workout is retained.",
      );
    }
    setFinishing(false);
  }
  function updateSets(
    index: number,
    sets: WorkoutEditorData["exercises"][number]["sets"],
  ) {
    edit({
      ...data,
      exercises: data.exercises.map((exercise, i) =>
        i === index ? { ...exercise, sets } : exercise,
      ),
    });
  }

  return (
    <section className="space-y-4" aria-label="Workout logging">
      <fieldset disabled={finishing} className="min-w-0 space-y-4">
        <div className="surface-card space-y-3 p-5">
          <label className="grid gap-1 font-semibold">
            Training date
            <input
              className="field"
              type="date"
              max={today}
              value={data.trainingOn}
              onChange={(event) => edit({ ...data, trainingOn: event.target.value })}
            />
          </label>
          <p role="status" aria-live="polite" className="font-semibold">
            {status}
          </p>
          {message && (
            <p role="alert" className="text-sm text-[var(--danger)]">
              {message}
            </p>
          )}
          {status === "Save failed" && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => setStatus("Unsaved changes")}
            >
              Retry save
            </button>
          )}
          {status !== "Saved" && (
            <button
              type="button"
              className="btn-secondary"
              disabled={status === "Saving"}
              onClick={checkSaved}
            >
              Compare current saved values
            </button>
          )}
        </div>
        {conflict && (
          <section
            className="surface-card space-y-3 border-amber-500 p-5"
            aria-label="Current saved workout"
          >
            <h2 className="text-lg font-semibold">Current saved version</h2>
            <p>Training date: {conflict.trainingOn}</p>
            {conflict.exercises.map((exercise) => (
              <div key={exercise.id}>
                <h3 className="font-semibold">{exercise.name}</h3>
                <ul>
                  {exercise.sets.map((set, index) => (
                    <li key={index}>
                      {set.value}{" "}
                      {exercise.measurement === "SECONDS" ? "seconds" : "repetitions"} ·{" "}
                      {set.weightKg} kg
                    </li>
                  ))}
                </ul>
                {!exercise.sets.length && <p>No sets recorded</p>}
              </div>
            ))}
            <p className="muted text-sm">
              Review and adjust your unsaved values below before saving them over this
              version.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setData(conflict);
                  setRevision(conflict.revision);
                  setConflict(null);
                  setStatus("Saved");
                  setMessage("");
                }}
              >
                Use saved version
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setRevision(conflict.revision);
                  setConflict(null);
                  setStatus("Unsaved changes");
                  setMessage("");
                }}
              >
                Save my reconciled values
              </button>
            </div>
          </section>
        )}
        {data.exercises.map((exercise, exerciseIndex) => (
          <section
            className="surface-card space-y-3 p-5"
            key={exercise.id}
            aria-label={exercise.name}
          >
            <h2 className="text-xl font-semibold">{exercise.name}</h2>
            {references[exercise.id] && (
              <PreviousExerciseResults
                reference={references[exercise.id]!}
                trainingOn={data.trainingOn}
                workoutId={data.id}
              />
            )}
            <p className="muted text-sm">
              {exercise.measurement === "SECONDS" ? "Seconds" : "Repetitions"} ·
              optional kilograms
            </p>
            {exercise.sets.map((set, setIndex) => (
              <div
                key={setIndex}
                className="grid grid-cols-2 items-end gap-3 rounded-xl border border-[var(--border)] p-3 sm:grid-cols-[1fr_1fr_auto]"
              >
                <label className="grid gap-1 text-sm font-semibold">
                  Set {setIndex + 1}{" "}
                  {exercise.measurement === "SECONDS" ? "seconds" : "repetitions"}
                  <input
                    className="field"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={set.value}
                    onChange={(event) =>
                      updateSets(
                        exerciseIndex,
                        exercise.sets.map((entry, i) =>
                          i === setIndex
                            ? { ...entry, value: event.target.value }
                            : entry,
                        ),
                      )
                    }
                  />
                </label>
                <label className="grid gap-1 text-sm font-semibold">
                  Set {setIndex + 1} weight (kg)
                  <input
                    className="field"
                    type="number"
                    min="0"
                    step="0.01"
                    value={set.weightKg}
                    onChange={(event) =>
                      updateSets(
                        exerciseIndex,
                        exercise.sets.map((entry, i) =>
                          i === setIndex
                            ? { ...entry, weightKg: event.target.value }
                            : entry,
                        ),
                      )
                    }
                  />
                </label>
                <button
                  type="button"
                  className="btn-secondary col-span-2 sm:col-span-1"
                  aria-label={`Remove ${exercise.name} set ${setIndex + 1}`}
                  onClick={() =>
                    updateSets(
                      exerciseIndex,
                      exercise.sets.filter((_, i) => i !== setIndex),
                    )
                  }
                >
                  Remove set
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn-secondary"
              onClick={() =>
                updateSets(exerciseIndex, [
                  ...exercise.sets,
                  { value: "", weightKg: "" },
                ])
              }
            >
              Add set to {exercise.name}
            </button>
          </section>
        ))}
        {mode === "draft" && (
          <div className="surface-card space-y-2 p-5">
            <p className="muted text-sm">
              Finish after your changes are saved. A partial workout counts with at
              least one recorded set.
            </p>
            <button
              type="button"
              className="btn-primary"
              disabled={
                status !== "Saved" ||
                conflict !== null ||
                !data.exercises.some((exercise) => exercise.sets.length > 0)
              }
              onClick={finish}
            >
              {finishing ? "Finishing workout…" : "Finish workout"}
            </button>
          </div>
        )}
        {mode === "completed" && (
          <p className="muted text-sm">
            Corrections save automatically. Keep at least one valid set; the workout
            stays completed.
          </p>
        )}
      </fieldset>
    </section>
  );
}
