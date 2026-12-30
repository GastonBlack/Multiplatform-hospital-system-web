import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api/errors";
import { getPatientProfile } from "@/features/patients/api.server";
import { getProfile } from "@/features/users/api.server";
import { requireSession } from "@/lib/auth/guards.server";
import { Profile } from "../(patient)/components/profile";

export const metadata = { title: "My profile" };

export default async function AccountProfilePage() {
  const { token } = await requireSession();
  let profile;
  let patient;
  try {
    profile = await getProfile(token);
    if (profile.profileType === "Patient") patient = await getPatientProfile(token);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login?expired=1");
    throw error;
  }

  return <Profile profile={profile} patient={patient} />;
}
