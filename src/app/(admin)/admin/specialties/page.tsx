import { AdminSection } from "../../components/admin-section";
import { SchedulingForm } from "@/app/components/scheduling-form";
import { schedulingField, schedulingPanel } from "@/app/components/scheduling-styles";
import { readScheduling } from "@/app/components/scheduling-read.server";
import { listSpecialties } from "@/features/scheduling/api.server";
import { requireAdmin } from "@/lib/auth/guards.server";
import { saveSpecialty } from "./actions";

export default async function SpecialtiesPage() {
  const { token } = await requireAdmin();
  const { data, error } = await readScheduling(() => listSpecialties(token), "/admin/specialties");
  return (
    <div className="grid max-w-3xl gap-4">
      <AdminSection title="Medical specialties" />
      <section className={schedulingPanel}>
        <h2 className="font-semibold">Add specialty</h2>
        <SchedulingForm action={saveSpecialty.bind(null, null)} label="Add specialty">
          <label className="grid gap-1 text-sm">Name<input name="name" required className={schedulingField} /></label>
          <label className="flex min-h-10 items-center gap-2 text-sm"><input name="isActive" type="checkbox" defaultChecked /> Active</label>
        </SchedulingForm>
      </section>
      <section className={schedulingPanel}>
        <h2 className="font-semibold">Catalog</h2>
        {error && <p role="alert" className="text-red-700">{error}</p>}
        {data?.length === 0 && <p>No specialties yet.</p>}
        {data?.map((specialty) => (
          <SchedulingForm key={specialty.id} action={saveSpecialty.bind(null, specialty.id)} label="Save changes" className="border-t border-slate-200 pt-3">
            <label className="grid gap-1 text-sm">Name<input key={specialty.name} name="name" defaultValue={specialty.name} required className={schedulingField} /></label>
            <label className="flex min-h-10 items-center gap-2 text-sm"><input key={String(specialty.isActive)} name="isActive" type="checkbox" defaultChecked={specialty.isActive} /> Active</label>
          </SchedulingForm>
        ))}
      </section>
    </div>
  );
}
