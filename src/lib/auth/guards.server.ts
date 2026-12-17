import "server-only";
import { notFound, redirect } from "next/navigation";
import { getRenderSession } from "./render-session.server";
import { isActiveAdmin, isActiveDoctor, isActivePatient, isActiveReceptionist } from "./policy";

export async function requireSession() {
  const auth = await getRenderSession();
  if (!auth) redirect("/login?expired=1");
  return auth;
}

export async function requireAdmin() {
  const auth = await getRenderSession();
  if (!auth || !isActiveAdmin(auth.session)) notFound();
  return auth;
}

export async function requireReceptionist() {
  const auth = await getRenderSession("/reception");
  if (!auth || !isActiveReceptionist(auth.session)) notFound();
  return auth;
}

export async function requireDoctor() {
  const auth = await requireSession();
  if (!isActiveDoctor(auth.session)) redirect("/access-denied");
  return auth;
}

export async function requirePatient() {
  const auth = await requireSession();
  if (!isActivePatient(auth.session)) redirect("/access-denied");
  return auth;
}
