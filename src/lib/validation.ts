import { z } from "zod";
import { isIanaTimeZone } from "@/lib/timezone";

export const timezoneSchema = z
  .string()
  .trim()
  .min(1, "Choose a timezone.")
  .refine(isIanaTimeZone, "Choose a valid IANA timezone.");

export const timezoneConfirmationSchema = z.object({
  timezone: timezoneSchema,
  confirmed: z.literal(true, {
    error: "Confirm this timezone before continuing.",
  }),
});

export const habitInputSchema = z
  .object({
    name: z.string().trim().min(1, "Name your habit.").max(100),
    icon: z.string().trim().max(24).optional(),
    scheduleKind: z.enum(["DAILY", "WEEKLY", "MONTHLY"]),
    weekdays: z.array(z.coerce.number().int().min(1).max(7)),
    dayOfMonth: z.coerce.number().int().min(1).max(31).optional(),
  })
  .superRefine((value, context) => {
    if (value.scheduleKind === "WEEKLY" && value.weekdays.length === 0) {
      context.addIssue({
        code: "custom",
        message: "Choose at least one weekday.",
        path: ["weekdays"],
      });
    }
    if (value.scheduleKind === "MONTHLY" && !value.dayOfMonth) {
      context.addIssue({
        code: "custom",
        message: "Choose a day of the month.",
        path: ["dayOfMonth"],
      });
    }
  });

export const taskInputSchema = z.object({
  title: z.string().trim().min(1, "Describe the task.").max(200),
  scheduledFor: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid scheduled date.")
    .optional(),
  scheduledTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a valid time.")
    .optional(),
});

const kilograms = z.coerce
  .number()
  .positive("Weight must be greater than zero.")
  .max(1000, "Weight must be 1000 kg or less.")
  .refine((value) => Number.isInteger(value * 100), "Use at most two decimal places.");

export const weightEntrySchema = z.object({
  recordedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date."),
  weightKg: kilograms,
  notes: z.string().trim().max(500, "Notes must be 500 characters or less.").optional(),
});

export const weightGoalSchema = z.object({ weightGoalKg: kilograms.nullable() });
