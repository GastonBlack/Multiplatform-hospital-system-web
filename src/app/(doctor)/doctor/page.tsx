import { requireDoctor } from "@/lib/auth/guards.server";
import { RolePortalShell } from "@/app/components/role-portal-shell";

export default async function DoctorPortalPage() {
  await requireDoctor();

  return (
    <RolePortalShell
      eyebrow="DOCTOR PORTAL"
      title="Doctor workspace"
      description="Your agenda, availability and patient information will be available here."
    />
  );
}
