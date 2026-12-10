import assert from "node:assert/strict";
import { resolve } from "node:path";
import { afterEach, before, beforeEach, mock, test } from "node:test";
import { pathToFileURL } from "node:url";
import type { Session } from "../src/features/auth/types";

const userId = "11111111-1111-1111-1111-111111111111";
const patientId = "22222222-2222-2222-2222-222222222222";
const employeeId = "33333333-3333-3333-3333-333333333333";
const nationalId = "01234567";
const patient = {
  patientId,
  userId,
  firstName: "Ana",
  lastName: "Perez",
  nationalIdentificationNumber: nationalId,
  accountStatus: 1,
  identityVerifiedAt: null,
};
const admin: Session = {
  userId: "44444444-4444-4444-4444-444444444444",
  sessionId: "session",
  profileType: 3,
  accountStatus: 2,
  role: "Administrator",
};
const receptionist: Session = { ...admin, role: "Receptionist" };
const originalFetch = globalThis.fetch;
const originalBase = process.env.API_BASE_URL;
let session: Session | null;
let cleared: boolean;

mock.module("next/navigation", {
  exports: {
    notFound: () => { throw new Error("NOT_FOUND"); },
    redirect: (path: string) => { throw new Error(`REDIRECT:${path}`); },
  },
});
mock.module("next/headers", {
  exports: { headers: async () => new Headers() },
});
mock.module(pathToFileURL(resolve("src/lib/auth/session.server.ts")).href, {
  exports: {
    readToken: async () => "access-token",
    readRefreshToken: async () => undefined,
    clearTokens: async () => { cleared = true; },
  },
});

let patients: typeof import("../src/app/components/patient-lookup-actions");
let changeEmployeeAccountAction: typeof import("../src/app/(admin)/admin/employee-details-action").changeEmployeeAccountAction;
before(async () => {
  patients = await import("../src/app/components/patient-lookup-actions");
  ({ changeEmployeeAccountAction } = await import("../src/app/(admin)/admin/employee-details-action"));
});

beforeEach(() => {
  process.env.API_BASE_URL = "https://hospital.test";
  session = admin;
  cleared = false;
});
afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalBase === undefined) delete process.env.API_BASE_URL;
  else process.env.API_BASE_URL = originalBase;
});

function backend(...responses: Response[]) {
  const requests: Array<[string, string | undefined]> = [];
  globalThis.fetch = async (input, options) => {
    const url = new URL(String(input));
    if (url.pathname === "/api/auth/session") {
      return session ? Response.json(session) : new Response(null, { status: 401 });
    }
    assert.equal(new Headers(options?.headers).get("Authorization"), "Bearer access-token");
    assert.equal(options?.body, undefined);
    assert.equal(new Headers(options?.headers).has("Content-Type"), false);
    requests.push([url.pathname + url.search, options?.method]);
    const response = responses.shift();
    assert.ok(response, "Unexpected request");
    return response;
  };
  return requests;
}

test("patient lookup preserves leading zeros and rejects invalid input before contacting the directory", async () => {
  const requests = backend(Response.json(patient), Response.json(patient));
  assert.match((await patients.lookupAdminPatientAction("01234567\n")).message ?? "", /exactly 8 digits/);
  assert.deepEqual(await patients.lookupAdminPatientAction(nationalId), { patient });
  session = receptionist;
  assert.deepEqual(await patients.lookupReceptionPatientAction(nationalId), { patient });
  assert.deepEqual(requests, Array.from({ length: 2 }, () => [
    `/api/patients/lookup?nationalIdentificationNumber=${nationalId}`, "GET",
  ]));
});

test("actions reject unauthorized roles and inactive sessions before calling protected endpoints", async () => {
  const requests = backend();
  await assert.rejects(patients.verifyPatientIdentityAction(nationalId, patientId, userId), /NOT_FOUND/);
  for (const caller of [receptionist, { ...admin, accountStatus: 3 as const }, { ...admin, role: null }, null]) {
    session = caller;
    await assert.rejects(patients.changePatientAccountAction(nationalId, userId, "suspend"), /NOT_FOUND/);
    await assert.rejects(patients.changePatientAccountAction(nationalId, userId, "deactivate"), /NOT_FOUND/);
  }
  session = { ...receptionist, accountStatus: 4 };
  await assert.rejects(patients.lookupReceptionPatientAction(nationalId), /NOT_FOUND/);
  assert.deepEqual(requests, []);
});

test("verification uses patient ID and refreshes status from the API after 204 or 409", async () => {
  session = receptionist;
  for (const [responseStatus, accountStatus] of [[204, 2], [409, 3]]) {
    const verified = { ...patient, accountStatus, identityVerifiedAt: "2026-12-10T15:00:00Z" };
    const requests = backend(new Response(null, { status: responseStatus }), Response.json(verified));
    const result = await patients.verifyPatientIdentityAction(nationalId, patientId, userId);
    assert.deepEqual(result.detail, { patient: verified });
    assert.equal(Boolean(result.message), responseStatus === 409);
    assert.deepEqual(requests, [
      [`/api/patients/${patientId}/verify-identity`, "POST"],
      [`/api/patients/lookup?nationalIdentificationNumber=${nationalId}`, "GET"],
    ]);
  }
});

test("account mutations use user ID and refresh after a patient reactivation conflict", async () => {
  const requests = backend(new Response(null, { status: 409 }), Response.json(patient));
  const result = await patients.changePatientAccountAction(nationalId, userId, "reactivate");
  assert.match(result.message ?? "", /must be verified/);
  assert.deepEqual(result.detail, { patient });
  assert.deepEqual(requests, [
    [`/api/users/${userId}/reactivate`, "POST"],
    [`/api/patients/lookup?nationalIdentificationNumber=${nationalId}`, "GET"],
  ]);
});

test("doctor and staff account changes resolve the user ID and reload the profile", async () => {
  for (const section of ["doctors", "staff"] as const) {
    for (const [change, accountStatus] of [["suspend", "Suspended"], ["deactivate", "Deactivated"]] as const) {
      const before = { userId, accountStatus: "Active" };
      const after = { ...before, accountStatus };
      const requests = backend(Response.json(before), new Response(null, { status: 204 }), Response.json(after));
      assert.deepEqual((await changeEmployeeAccountAction(section, employeeId, change)).detail, { data: after });
      assert.deepEqual(requests, [
        [`/api/${section}/${employeeId}`, "GET"],
        [`/api/users/${userId}/${change}`, "POST"],
        [`/api/${section}/${employeeId}`, "GET"],
      ]);
    }
  }
});

test("patient deactivation refreshes the result after success or conflict", async () => {
  const deactivated = { ...patient, accountStatus: 4 };
  for (const status of [204, 409]) {
    const requests = backend(new Response(null, { status }), Response.json(deactivated));
    const result = await patients.changePatientAccountAction(nationalId, userId, "deactivate");
    assert.deepEqual(result.detail, { patient: deactivated });
    assert.equal(Boolean(result.message), status === 409);
    assert.equal(cleared, false);
    assert.deepEqual(requests, [
      [`/api/users/${userId}/deactivate`, "POST"],
      [`/api/patients/lookup?nationalIdentificationNumber=${nationalId}`, "GET"],
    ]);
  }
});

test("successful self-suspension or self-deactivation clears the session and redirects before reload", async () => {
  for (const change of ["suspend", "deactivate"] as const) {
    cleared = false;
    const requests = backend(Response.json({ userId: admin.userId }), new Response(null, { status: 204 }));
    await assert.rejects(changeEmployeeAccountAction("staff", employeeId, change), /REDIRECT:\/login\?expired=1/);
    assert.equal(cleared, true);
    assert.deepEqual(requests, [
      [`/api/staff/${employeeId}`, "GET"],
      [`/api/users/${admin.userId}/${change}`, "POST"],
    ]);
  }
});

test("401 renews the session and 403 and 404 produce safe, specific messages", async () => {
  session = receptionist;
  backend(new Response(null, { status: 401 }));
  await assert.rejects(patients.verifyPatientIdentityAction(nationalId, patientId, userId), /REDIRECT:\/session\/refresh\?returnTo=%2Freception/);
  backend(new Response(null, { status: 403 }));
  assert.match((await patients.lookupReceptionPatientAction(nationalId)).message ?? "", /permission/);
  backend(new Response(null, { status: 404 }));
  assert.match((await patients.lookupReceptionPatientAction(nationalId)).message ?? "", /No patient was found/);
});
