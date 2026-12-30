import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api/errors";
import { getProfile } from "@/features/users/api.server";
import { getPatientProfile } from "@/features/patients/api.server";
import { requirePatient } from "@/lib/auth/guards.server";
import { Profile } from "../../components/profile";

export const metadata = { title: "My profile" };

export default async function PatientProfilePage() {
  const { token } = await requirePatient();
  let profile;
  let patient;
  try {
    profile = await getProfile(token);
    patient = await getPatientProfile(token);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login?expired=1");
    throw error;
  }

  return <Profile profile={profile} patient={patient} />;
}
