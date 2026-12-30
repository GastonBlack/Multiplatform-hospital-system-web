import { ApiError } from "@/lib/api/errors";
import { getProfile } from "@/features/users/api.server";
import { requireDoctor } from "@/lib/auth/guards.server";
import { redirect } from "next/navigation";
import { Profile } from "@/app/(patient)/components/profile";

export const metadata = { title: "My profile" };

export default async function DoctorProfilePage() {
  const { token } = await requireDoctor();
  let profile;
  try {
    profile = await getProfile(token);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login?expired=1");
    throw error;
  }

  return (
    <div className="px-6 pb-16 sm:px-9 lg:px-[50px]">
      <Profile profile={profile} />
    </div>
  );
}
