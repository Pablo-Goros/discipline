"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireCurrentUser } from "@/lib/session";
import { timezoneChangePreview } from "@/lib/timezone";
import { timezoneConfirmationSchema } from "@/lib/validation";

export type AccountActionState = {
  error: string | null;
};

export const initialAccountActionState: AccountActionState = { error: null };

function readString(formData: FormData, field: string): string {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

function readTimezoneConfirmation(formData: FormData) {
  return timezoneConfirmationSchema.safeParse({
    timezone: readString(formData, "timezone"),
    confirmed: formData.get("confirmed") === "on",
  });
}

export async function confirmInitialTimezone(
  _: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const parsed = readTimezoneConfirmation(formData);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Unable to save timezone." };
  }

  const user = await requireCurrentUser();

  await prisma.user.update({
    where: { id: user.id },
    data: {
      timezone: parsed.data.timezone,
      timezoneConfirmedAt: new Date(),
    },
  });

  revalidatePath("/home");
  redirect("/home");
}

export async function changeTimezone(
  _: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const parsed = readTimezoneConfirmation(formData);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Unable to save timezone." };
  }

  const user = await requireCurrentUser();

  if (!user.timezone) {
    return { error: "Confirm your initial timezone before changing it." };
  }

  if (user.timezone === parsed.data.timezone) {
    return { error: "Choose a different timezone to make a change." };
  }

  const currentPreview = timezoneChangePreview(user.timezone, parsed.data.timezone);
  const submittedPreviousDate = readString(formData, "previousDate");
  const submittedNextDate = readString(formData, "nextDate");

  if (
    submittedPreviousDate !== currentPreview.previousDate ||
    submittedNextDate !== currentPreview.nextDate
  ) {
    return {
      error:
        "The local date has changed since this preview. Review the updated dates and confirm again.",
    };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      timezone: parsed.data.timezone,
      timezoneConfirmedAt: new Date(),
    },
  });

  revalidatePath("/home");
  revalidatePath("/settings");
  redirect("/settings");
}

export async function permanentlyDeleteAccount(
  _: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  const user = await requireCurrentUser();
  const enteredEmail = readString(formData, "email").trim().toLowerCase();
  const confirmation = readString(formData, "confirmation");

  if (enteredEmail !== user.email.toLowerCase()) {
    return { error: "Enter your Google email address exactly to continue." };
  }

  if (confirmation !== "DELETE MY ACCOUNT") {
    return { error: "Type DELETE MY ACCOUNT to confirm permanent deletion." };
  }

  try {
    await auth.api.deleteUser({ body: {}, headers: await headers() });
  } catch {
    return {
      error:
        "For your security, sign in with Google again and retry account deletion within 24 hours.",
    };
  }

  redirect("/");
}
