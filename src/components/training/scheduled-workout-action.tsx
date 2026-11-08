import Link from "next/link";
import { startWorkout } from "@/app/actions/workouts";
import { FormDialog } from "@/components/forms/form-dialog";

/** Shared schedule/Today action; actual performance date remains explicit. */
export function ScheduledWorkoutAction({
  occurrence,
  today,
}: {
  occurrence: {
    id: string;
    routineId: string;
    skipped: boolean;
    routine: { name: string; archivedAt: Date | null };
    workout: { id: string; status: "DRAFT" | "COMPLETED" } | null;
  };
  today: string;
}) {
  if (occurrence.workout)
    return (
      <Link
        className="btn-secondary"
        href={`/training/workouts/${occurrence.workout.id}`}
      >
        {occurrence.workout.status === "DRAFT" ? "Resume workout" : "View workout"}
      </Link>
    );
  if (occurrence.skipped || occurrence.routine.archivedAt) return null;
  return (
    <FormDialog
      action={startWorkout}
      title={`Start scheduled ${occurrence.routine.name}`}
      triggerLabel="Start workout"
      submitLabel="Start scheduled workout"
      description="The training date records when you actually train and can differ from the scheduled date."
    >
      <input type="hidden" name="routineId" value={occurrence.routineId} />
      <input type="hidden" name="occurrenceId" value={occurrence.id} />
      <label className="grid gap-1 font-semibold">
        Training date
        <input
          className="field"
          name="trainingOn"
          type="date"
          required
          defaultValue={today}
          max={today}
        />
      </label>
    </FormDialog>
  );
}
