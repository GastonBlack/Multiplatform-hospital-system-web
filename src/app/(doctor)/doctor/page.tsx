import { redirect } from "next/navigation";

export default async function DoctorPortalPage() {
  redirect("/doctor/agenda");
}
