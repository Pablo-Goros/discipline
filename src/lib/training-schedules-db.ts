import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  addScheduleDays,
  recurringDates,
  recurringDatesOutsideExceptions,
  scheduleDate,
} from "@/lib/training-schedule";

const day = (date: Date) => date.toISOString().slice(0, 10);

/** Called with the routine row locked. Versioned rules backfill elapsed planned dates on the next visit. */
export async function expandRoutineSchedule(
  tx: Prisma.TransactionClient,
  userId: string,
  routineId: string,
  through: string,
  from?: string,
) {
  const rules = await tx.trainingSchedule.findMany({
    where: { userId, routineId },
    orderBy: { startsOn: "asc" },
  });
  for (const rule of rules) {
    const end =
      rule.endsBefore && day(rule.endsBefore) <= through
        ? addScheduleDays(day(rule.endsBefore), -1)
        : through;
    const exceptions = await tx.trainingOccurrence.findMany({
      where: {
        userId,
        routineId,
        OR: [{ isException: true }, { workout: { isNot: null } }],
        cancelled: false,
      },
    });
    const dates = recurringDatesOutsideExceptions(
      recurringDates(
        from && from > day(rule.startsOn) ? from : day(rule.startsOn),
        end,
        rule.weekdays,
      ),
      exceptions.map((occurrence) => ({
        originalDate: day(occurrence.originalDate),
        scheduledDate: day(occurrence.scheduledDate),
      })),
    );
    await tx.trainingOccurrence.createMany({
      data: dates.map((date) => ({
        userId,
        routineId,
        scheduleId: rule.id,
        originalDate: scheduleDate(date),
        scheduledDate: scheduleDate(date),
      })),
      skipDuplicates: true,
    });
    // Re-enable a previously cancelled ordinary date when the user schedules it again.
    await tx.trainingOccurrence.updateMany({
      where: {
        userId,
        routineId,
        cancelled: true,
        isException: false,
        originalDate: { in: dates.map(scheduleDate) },
      },
      data: { cancelled: false, scheduleId: rule.id },
    });
  }
}

export async function stopRoutineSchedule(
  tx: Prisma.TransactionClient,
  userId: string,
  routineId: string,
  today: string,
  cancelExceptions = false,
) {
  await expandRoutineSchedule(tx, userId, routineId, today);
  await tx.trainingSchedule.updateMany({
    where: { userId, routineId, endsBefore: null },
    data: { endsBefore: scheduleDate(today) },
  });
  await tx.trainingOccurrence.updateMany({
    where: {
      userId,
      routineId,
      scheduledDate: { gte: scheduleDate(today) },
      ...(cancelExceptions ? { skipped: false } : { isException: false }),
      workout: { is: null },
    },
    data: { cancelled: true },
  });
}

export async function readTrainingSchedule(
  userId: string,
  today: string,
  scheduledOn?: string,
) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
    const routines = await tx.$queryRaw<
      { id: string }[]
    >`SELECT id FROM routines WHERE "userId" = ${userId} ORDER BY id FOR UPDATE`;
    for (const routine of routines)
      await expandRoutineSchedule(
        tx,
        userId,
        routine.id,
        scheduledOn ?? addScheduleDays(today, 28),
        scheduledOn,
      );
    return tx.trainingOccurrence.findMany({
      where: {
        userId,
        cancelled: false,
        ...(scheduledOn ? { scheduledDate: scheduleDate(scheduledOn) } : {}),
      },
      include: { routine: true, workout: { select: { id: true, status: true } } },
      orderBy: [{ scheduledDate: "asc" }, { id: "asc" }],
    });
  });
}
