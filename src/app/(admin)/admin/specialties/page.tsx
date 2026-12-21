import { AdminSection } from "../../components/admin-section";
import { readScheduling } from "@/app/components/scheduling-read.server";
import { listSpecialties } from "@/features/scheduling/api.server";
import { requireAdmin } from "@/lib/auth/guards.server";
import { deleteSpecialty, saveSpecialty } from "./actions";
import { SpecialtyCatalog } from "../../components/specialty-catalog";

export default async function SpecialtiesPage() {
  const { token } = await requireAdmin();
  const { data, error } = await readScheduling(() => listSpecialties(token), "/admin/specialties");
  return (
    <div className="grid w-full max-w-none gap-4">
      <AdminSection title="Medical specialties" />
      {error ? <p role="alert" className="text-red-700">{error}</p> : (
        <SpecialtyCatalog
          specialties={(data ?? []).filter((specialty) => specialty.isActive)}
          createAction={saveSpecialty.bind(null, null)}
          updateActions={Object.fromEntries((data ?? []).map((specialty) => [specialty.id, saveSpecialty.bind(null, specialty.id)]))}
          deleteActions={Object.fromEntries((data ?? []).map((specialty) => [specialty.id, deleteSpecialty.bind(null, specialty.id, specialty.name)]))}
        />
      )}
    </div>
  );
}
