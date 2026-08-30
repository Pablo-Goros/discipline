import { AppShell } from "@/components/navigation/app-shell";
import { requireCurrentUser } from "@/lib/session";

export default async function ProtectedLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireCurrentUser();

  return <AppShell user={{ name: user.name, email: user.email }}>{children}</AppShell>;
}
