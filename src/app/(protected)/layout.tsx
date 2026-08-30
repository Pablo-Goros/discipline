import { AppShell } from "@/components/navigation/app-shell";
import { requireCurrentUser } from "@/lib/session";

export default async function ProtectedLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireCurrentUser();

  return <AppShell>{children}</AppShell>;
}
