import { PatientLookup } from "@/app/components/patient-lookup";
import { requireReceptionist } from "@/lib/auth/guards.server";

export default async function ReceptionPage() {
  await requireReceptionist();
  return (
    <section className="py-8">
      <h1 className="mb-4 text-2xl font-bold text-[#243754]">Reception</h1>
      <PatientLookup mode="reception" />
    </section>
  );
}
