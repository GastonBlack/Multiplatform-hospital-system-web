"use server";

import { redirect } from "next/navigation";
import {
  login,
  registerPatient,
  revokeSession,
} from "@/features/auth/api.server";
import {
  clearTokens,
  readToken,
  readRefreshToken,
  saveTokens,
} from "@/lib/auth/session.server";
import { resolveSessionTokens } from "@/lib/auth/renewal.server";
import { getRenderSession } from "@/lib/auth/render-session.server";
import { ApiError } from "@/lib/api/errors";
import { getValidatedSession } from "@/features/auth/api.server";
import { isActiveDoctor, isActivePatient } from "@/lib/auth/policy";
import { loginValues, validateForm } from "./validation";
import type { FormState } from "./types";

function failure(error: unknown): FormState {
  if (error instanceof ApiError) {
    // Translate validation messages instead of exposing raw server diagnostics.
    const errors = Object.fromEntries(
      Object.entries(error.fields).map(([key]) => [
        key,
        ["Check this field. The value was not accepted."],
      ]),
    );
    return { message: error.message, errors };
  }
  return { message: "Something went wrong. Please try again." };
}

export async function loginAction(
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  let auth;
  try {
    auth = await getRenderSession("/profile");
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return failure(error);
  }
  if (auth) {
    redirect(
      isActiveDoctor(auth.session)
        ? "/doctor/agenda"
        : isActivePatient(auth.session)
          ? "/portal"
          : "/profile",
    );
  }
  const { values, errors } = validateForm(data, false);
  if (Object.keys(errors).length)
    return { errors, message: "Please check the highlighted fields." };
  let destination = "/profile";
  try {
    const response = await login(loginValues(values));
    const session = await getValidatedSession(response.accessToken);
    destination = isActiveDoctor(session)
      ? "/doctor/agenda"
      : isActivePatient(session)
        ? "/portal"
        : "/profile";
    await saveTokens(response);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return { message: "Incorrect ID or password. Please try again." };
    }
    return failure(error);
  }
  redirect(destination);
}

export async function registerAction(
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  const { values, errors } = validateForm(data, true);
  if (Object.keys(errors).length)
    return { errors, message: "Please check the highlighted fields." };
  try {
    await registerPatient(values);
  } catch (error) {
    return failure(error);
  }
  return {
    success: true,
    message:
      "Your account has been created and is pending verification. You can now sign in.",
  };
}

export async function logoutAction(): Promise<FormState> {
  let token: string | undefined;
  try {
    const result = await resolveSessionTokens(
      await readToken(),
      await readRefreshToken(),
    );
    if (result.kind === "current") token = result.accessToken;
    if (result.kind === "renewed") {
      await saveTokens(result.tokens);
      token = result.tokens.accessToken;
    }
  } catch (error) {
    return failure(error);
  }
  if (token) {
    try {
      await revokeSession(token);
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        // Retain the cookie so revocation can be retried instead of claiming success.
        return failure(error);
      }
    }
  }
  await clearTokens();
  redirect("/login");
}

export async function logoutOnThisDeviceAction(): Promise<never> {
  // Normal sign-out redirects after revocation. A returned failure allows local recovery.
  await logoutAction();
  await clearTokens();
  redirect("/login");
}
