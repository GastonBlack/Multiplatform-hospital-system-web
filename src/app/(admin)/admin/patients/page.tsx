import { AdminSection } from "../../components/admin-section";
import { PatientLookup } from "@/app/components/patient-lookup";
import { requireAdmin } from "@/lib/auth/guards.server";

export default async function AdminPatientsPage() {
  await requireAdmin();
  return (
    <div className="grid gap-4">
      <AdminSection title="Patients" />
      <PatientLookup mode="administration" />
    </div>
  );
}
