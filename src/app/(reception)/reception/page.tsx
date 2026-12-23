import { requireReceptionist } from "@/lib/auth/guards.server";
import { RolePortalShell } from "@/app/components/role-portal-shell";

export default async function ReceptionPage() {
  await requireReceptionist();

  return (
    <RolePortalShell
      eyebrow="RECEPTION PORTAL"
      title="Reception workspace"
      description="Patient lookup, identity verification and appointment assistance will be available here."
    />
  );
}
