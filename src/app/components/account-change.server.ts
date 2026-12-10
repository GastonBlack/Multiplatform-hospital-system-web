import "server-only";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api/errors";
import { renewalPath } from "@/lib/auth/return-path";
import { clearTokens } from "@/lib/auth/session.server";
import { changeAccountStatus } from "@/features/users/api.server";
import type { AccountChange } from "@/features/users/types";
import type { Session } from "@/features/auth/types";

export function isAccountChange(value: unknown): value is AccountChange {
  return value === "suspend" || value === "deactivate" || value === "reactivate";
}

export async function applyAccountChange(
  auth: { token: string; session: Session },
  userId: string,
  change: AccountChange,
  returnTo: string,
  conflictMessage = "This account status changed or the requested action is unavailable.",
) {
  const result = await submitAccountChange(
    () => changeAccountStatus(auth.token, userId, change),
    returnTo,
    conflictMessage,
  );
  if (
    result.refresh && !result.message &&
    (change === "suspend" || change === "deactivate") &&
    userId.toLowerCase() === auth.session.userId.toLowerCase()
  ) {
    await clearTokens();
    redirect("/login?expired=1");
  }
  return result;
}

export function isAccountTarget(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
}

export function accountRequestError(error: unknown, returnTo: string, notFound: string) {
  if (!(error instanceof ApiError)) return "Something went wrong. Please try again.";
  if (error.status === 401) redirect(renewalPath(returnTo));
  if (error.status === 404) return notFound;
  return error.message;
}

export async function submitAccountChange(
  submit: () => Promise<void>,
  returnTo: string,
  conflictMessage: string,
) {
  try {
    await submit();
    return { refresh: true };
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      return { refresh: true, message: conflictMessage };
    }
    return {
      refresh: false,
      message: accountRequestError(error, returnTo, "This account could not be found."),
    };
  }
}
