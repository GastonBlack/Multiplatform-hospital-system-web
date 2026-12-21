import { test, before, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { validateDoctorRegistration } from "../src/app/(admin)/admin/doctors/validation";
import { validateStaffRegistration } from "../src/app/(admin)/admin/staff/validation";
import { getValidatedSession } from "../src/features/auth/api.server";

let accessToken: string | undefined = "admin-token";
let refreshToken: string | undefined;
let session: unknown;
let registrationStatus = 201;
let registrationBody: unknown;
let posted: Record<string, unknown>[] = [];
let registrationEndpoint = "/api/doctors/register";
let returnPath = "/admin/doctors";
const originalFetch = globalThis.fetch;
const originalBase = process.env.API_BASE_URL;

mock.module("next/navigation", {
  exports: {
    redirect: (path: string) => {
      throw new Error(`REDIRECT:${path}`);
    },
    notFound: () => {
      throw new Error("NOT_FOUND");
    },
  },
});
mock.module("next/headers", {
  exports: {
    headers: async () => new Headers({ "x-mhs-return-path": returnPath }),
  },
});
mock.module(pathToFileURL(resolve("src/lib/auth/session.server.ts")).href, {
  exports: {
    readToken: async () => accessToken,
    readRefreshToken: async () => refreshToken,
    clearTokens: async () => {},
  },
});
mock.module(
  pathToFileURL(resolve("src/app/(admin)/components/employee-management.tsx"))
    .href,
  {
    exports: { EmployeeManagement: () => null },
  },
);

let registerDoctorAction: typeof import("../src/app/(admin)/admin/doctors/actions").registerDoctorAction;
let registerStaffAction: typeof import("../src/app/(admin)/admin/staff/actions").registerStaffAction;
let getEmployeeDetailsAction: typeof import("../src/app/(admin)/admin/employee-details-action").getEmployeeDetailsAction;
let updateEmployeeDetailsAction: typeof import("../src/app/(admin)/admin/employee-details-action").updateEmployeeDetailsAction;
let DoctorsPage: typeof import("../src/app/(admin)/admin/doctors/page").default;
let StaffPage: typeof import("../src/app/(admin)/admin/staff/page").default;
before(async () => {
  ({ registerDoctorAction } =
    await import("../src/app/(admin)/admin/doctors/actions"));
  ({ registerStaffAction } =
    await import("../src/app/(admin)/admin/staff/actions"));
  ({ getEmployeeDetailsAction, updateEmployeeDetailsAction } =
    await import("../src/app/(admin)/admin/employee-details-action"));
  ({ default: DoctorsPage } =
    await import("../src/app/(admin)/admin/doctors/page"));
  ({ default: StaffPage } =
    await import("../src/app/(admin)/admin/staff/page"));
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalBase === undefined) delete process.env.API_BASE_URL;
  else process.env.API_BASE_URL = originalBase;
});

const administrator = {
  userId: "admin",
  sessionId: "session",
  profileType: 3,
  accountStatus: 2,
  role: "Administrator",
};
const response = {
  userId: "doctor-user",
  doctorId: "doctor",
  employeeNumber: "EMP-000001",
  medicalLicenseNumber: "MED-12345",
  accountStatus: "Active",
};
function form(overrides: Record<string, string> = {}) {
  const data = new FormData();
  Object.entries({
    firstName: "Ana",
    lastName: "Perez",
    email: " Ana@Example.com ",
    nationalIdentificationNumber: "01234567",
    password: " pass ",
    medicalLicenseNumber: "MED-12345",
    ...overrides,
  }).forEach(([name, value]) => data.set(name, value));
  return data;
}

function backend(
  value: unknown = administrator,
  status = 201,
  body: unknown = response,
  section: "doctors" | "staff" = "doctors",
) {
  registrationEndpoint = `/api/${section}/register`;
  returnPath = `/admin/${section}`;
  session = value;
  registrationStatus = status;
  registrationBody = body;
  accessToken = "admin-token";
  refreshToken = undefined;
  posted = [];
  process.env.API_BASE_URL = "https://localhost:7109";
  globalThis.fetch = async (url, init) => {
    assert.equal(init?.cache, "no-store");
    assert.equal(
      (init?.headers as Record<string, string>).Authorization,
      "Bearer admin-token",
    );
    if (new URL(String(url)).pathname === "/api/auth/session")
      return new Response(session ? JSON.stringify(session) : null, {
        status: session ? 200 : 401,
      });
    if (
      init?.method === "GET" &&
      ["/api/doctors", "/api/staff"].includes(new URL(String(url)).pathname)
    ) {
      return new Response(
        JSON.stringify({
          items: [],
          page: 1,
          pageSize: 25,
          totalCount: 0,
          totalPages: 0,
        }),
      );
    }
    assert.equal(String(url), `https://localhost:7109${registrationEndpoint}`);
    assert.equal(init?.method, "POST");
    assert.equal(
      (init?.headers as Record<string, string>)["Content-Type"],
      "application/json",
    );
    posted.push(JSON.parse(init?.body as string));
    return new Response(
      registrationBody === undefined ? null : JSON.stringify(registrationBody),
      { status: registrationStatus },
    );
  };
}

test("doctor registration validates required fields and ignores generated and privileged fields", () => {
  const { values, errors } = validateDoctorRegistration(
    form({
      employeeNumber: "EMP-FAKE",
      accountStatus: "Active",
      role: "Administrator",
      profileType: "Staff",
    }),
  );
  assert.deepEqual(errors, {});
  assert.equal(values.nationalIdentificationNumber, "01234567");
  assert.equal(values.password, " pass ");
  assert.equal(values.email, "ana@example.com");
  assert.deepEqual(
    Object.keys(values).sort(),
    [
      "email",
      "firstName",
      "lastName",
      "medicalLicenseNumber",
      "nationalIdentificationNumber",
      "password",
    ].sort(),
  );
  for (const name of Object.keys(values))
    assert.ok(validateDoctorRegistration(form({ [name]: "" })).errors[name]);
});

test("doctor registration rejects invalid identifiers, lengths, emails and non-text values", () => {
  for (const id of [
    "1234567",
    "123456789",
    " 01234567",
    "01234567\n",
    "01.234.567",
    "01-234567",
    "０１２３４５６７",
  ])
    assert.ok(
      validateDoctorRegistration(form({ nationalIdentificationNumber: id }))
        .errors.nationalIdentificationNumber,
    );
  for (const [name, value] of [
    ["firstName", "A"],
    ["lastName", "x".repeat(121)],
    ["password", "12345"],
    ["password", "1234567890123"],
    ["email", "a b@example.com"],
    ["email", "a".repeat(140) + "@example.com"],
    ["medicalLicenseNumber", "   "],
  ])
    assert.ok(validateDoctorRegistration(form({ [name]: value })).errors[name]);
  const data = form();
  data.set("nationalIdentificationNumber", new Blob(["01234567"]), "id.txt");
  assert.ok(
    validateDoctorRegistration(data).errors.nationalIdentificationNumber,
  );
});

test("active backend-validated Administrator registers a doctor and receives only safe confirmation", async () => {
  backend();
  assert.ok(await DoctorsPage({}));
  assert.ok(await StaffPage({}));
  const result = await registerDoctorAction({}, form());
  assert.deepEqual(result, {
    success: true,
    message: "Doctor registered successfully.",
    employeeNumber: "EMP-000001",
  });
  assert.deepEqual(posted, [validateDoctorRegistration(form()).values]);
  assert.equal("password" in result, false);
  assert.equal("token" in result, false);
  assert.equal(response.accountStatus, "Active");
});

test("registration action rejects missing sessions, every non-admin role and inactive administrators", async () => {
  for (const value of [
    null,
    { ...administrator, role: undefined },
    { ...administrator, role: null },
    ...["Patient", "Doctor", "Receptionist", "Staff", "administrator"].map(
      (role) => ({ ...administrator, role }),
    ),
    ...[1, 3, 4].map((accountStatus) => ({ ...administrator, accountStatus })),
  ]) {
    backend(value);
    await assert.rejects(DoctorsPage({}), /NOT_FOUND/);
    await assert.rejects(StaffPage({}), /NOT_FOUND/);
    await assert.rejects(registerDoctorAction({}, form()), /NOT_FOUND/);
    assert.equal(posted.length, 0);
  }
  backend();
  accessToken = undefined;
  await assert.rejects(DoctorsPage({}), /NOT_FOUND/);
  await assert.rejects(StaffPage({}), /NOT_FOUND/);
  await assert.rejects(registerDoctorAction({}, form()), /NOT_FOUND/);
  assert.equal(posted.length, 0);
});

test("registration rechecks permissions on every action and validates before posting", async () => {
  backend();
  await registerDoctorAction({}, form());
  session = { ...administrator, role: "Receptionist" };
  await assert.rejects(registerDoctorAction({}, form()), /NOT_FOUND/);
  assert.equal(posted.length, 1);
  backend();
  const result = await registerDoctorAction({}, form({ firstName: "A" }));
  assert.ok(result.errors?.firstName);
  assert.equal(posted.length, 0);
});

test("registration handles both 400 formats and returns safe field feedback without submitted values", async () => {
  for (const body of [
    { errors: { MedicalLicenseNumber: ["Private diagnostic"] } },
    { message: "Private diagnostic", statusCode: 400 },
  ]) {
    backend(administrator, 400, body);
    const result = await registerDoctorAction({}, form());
    assert.equal(result.success, undefined);
    assert.ok(result.message);
    assert.doesNotMatch(
      JSON.stringify(result),
      /Private diagnostic|pass|admin-token/,
    );
    if ("errors" in body) assert.ok(result.errors?.medicalLicenseNumber);
  }
});

test("registration handles each known conflict and 403 without exposing unknown diagnostics", async () => {
  for (const message of [
    "Email is already registered.",
    "Identification number is already registered.",
    "Medical license number is already registered.",
  ]) {
    backend(administrator, 409, { message });
    assert.equal((await registerDoctorAction({}, form())).message, message);
  }
  backend(administrator, 409, { message: "Private diagnostic" });
  assert.equal(
    (await registerDoctorAction({}, form())).message,
    "An account already exists with these details.",
  );
  backend(administrator, 403, {});
  assert.match((await registerDoctorAction({}, form())).message!, /permission/);
});

test("expired sessions and API 401 enter session recovery without retrying registration", async () => {
  backend(null);
  refreshToken = "refresh-cookie";
  await assert.rejects(
    registerDoctorAction({}, form()),
    /REDIRECT:\/session\/refresh/,
  );
  assert.equal(posted.length, 0);
  backend(administrator, 401, undefined);
  await assert.rejects(
    registerDoctorAction({}, form()),
    /REDIRECT:\/session\/refresh\?returnTo=%2Fadmin%2Fdoctors/,
  );
  assert.equal(posted.length, 1);
});

test("service failures remain safe failures and never authorize registration", async () => {
  backend(administrator, 500, { message: "Private diagnostic" });
  assert.match(
    (await registerDoctorAction({}, form())).message!,
    /unavailable/,
  );
  backend();
  const fetchSession = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (new URL(String(url)).pathname === "/api/doctors/register")
      throw new TypeError("Private diagnostic");
    return fetchSession(url, init);
  };
  assert.match(
    (await registerDoctorAction({}, form())).message!,
    /Unable to connect/,
  );
  backend();
  globalThis.fetch = async () => {
    throw new TypeError("Private diagnostic");
  };
  await assert.rejects(registerDoctorAction({}, form()), /Unable to connect/);
  assert.equal(posted.length, 0);
  await assert.rejects(getValidatedSession("admin-token"), /Unable to connect/);
});

function staffForm(overrides: Record<string, string> = {}) {
  return form({ staffRole: "Receptionist", ...overrides });
}

test("staff registration validates exact roles, preserves identifiers/passwords and excludes generated fields", () => {
  for (const staffRole of ["Receptionist", "Administrator"]) {
    const { values, errors } = validateStaffRegistration(
      staffForm({ staffRole, employeeNumber: "FAKE", accountStatus: "Active" }),
    );
    assert.deepEqual(errors, {});
    assert.equal(values.staffRole, staffRole);
    assert.equal(values.nationalIdentificationNumber, "01234567");
    assert.equal(values.password, " pass ");
    assert.equal(values.email, "ana@example.com");
    assert.deepEqual(
      Object.keys(values).sort(),
      [
        "firstName",
        "lastName",
        "email",
        "nationalIdentificationNumber",
        "password",
        "staffRole",
      ].sort(),
    );
  }
  for (const staffRole of [
    "",
    "1",
    "2",
    "Staff",
    "Doctor",
    "receptionist",
    "Administrator ",
  ])
    assert.ok(
      validateStaffRegistration(staffForm({ staffRole })).errors.staffRole,
    );
  for (const id of [
    "1234567",
    "123456789",
    " 01234567",
    "01.234.567",
    "０１２３４５６７",
  ])
    assert.ok(
      validateStaffRegistration(staffForm({ nationalIdentificationNumber: id }))
        .errors.nationalIdentificationNumber,
    );
  const file = staffForm();
  file.set("staffRole", new Blob(["Administrator"]), "role.txt");
  assert.ok(validateStaffRegistration(file).errors.staffRole);
});

test("active administrators register either staff role without changing their own session", async () => {
  for (const staffRole of ["Receptionist", "Administrator"]) {
    backend(
      administrator,
      201,
      {
        userId: "new-user",
        staffId: "new-staff",
        employeeNumber: "EMP-000002",
        staffRole,
        accountStatus: "Active",
      },
      "staff",
    );
    const result = await registerStaffAction({}, staffForm({ staffRole }));
    assert.deepEqual(result, {
      success: true,
      message: "Staff member registered successfully.",
      employeeNumber: "EMP-000002",
    });
    assert.deepEqual(posted, [
      validateStaffRegistration(staffForm({ staffRole })).values,
    ]);
    assert.doesNotMatch(
      JSON.stringify(result),
      /admin-token|password|pass|new-user/,
    );
    assert.equal(
      (await getValidatedSession("admin-token"))?.role,
      "Administrator",
    );
  }
});

test("staff registration rejects missing sessions, non-administrators and inactive administrators before posting", async () => {
  for (const value of [
    null,
    { ...administrator, role: undefined },
    ...["Patient", "Doctor", "Receptionist", "Staff"].map((role) => ({
      ...administrator,
      role,
    })),
    ...[1, 3, 4].map((accountStatus) => ({ ...administrator, accountStatus })),
  ]) {
    backend(value, 201, {}, "staff");
    await assert.rejects(registerStaffAction({}, staffForm()), /NOT_FOUND/);
    assert.equal(posted.length, 0);
  }
  backend(administrator, 201, {}, "staff");
  accessToken = undefined;
  await assert.rejects(registerStaffAction({}, staffForm()), /NOT_FOUND/);
  assert.equal(posted.length, 0);
});

test("staff registration rechecks permissions and rejects invalid input without returning credentials", async () => {
  backend(administrator, 201, { employeeNumber: "EMP-000002" }, "staff");
  const invalid = await registerStaffAction(
    {},
    staffForm({ staffRole: "Staff", firstName: "A", password: "123" }),
  );
  assert.ok(invalid.errors?.staffRole);
  assert.ok(invalid.errors?.firstName);
  assert.ok(invalid.errors?.password);
  assert.equal("values" in invalid, false);
  assert.equal(posted.length, 0);
  await registerStaffAction({}, staffForm());
  session = { ...administrator, role: "Receptionist" };
  await assert.rejects(registerStaffAction({}, staffForm()), /NOT_FOUND/);
  assert.equal(posted.length, 1);
});

test("staff registration supports both 400 formats, conflict details, access denial and safe service errors", async () => {
  for (const body of [
    { errors: { StaffRole: ["Private diagnostic"] } },
    { message: "Private diagnostic" },
  ]) {
    backend(administrator, 400, body, "staff");
    const result = await registerStaffAction({}, staffForm());
    assert.ok(result.message);
    if ("errors" in body) assert.ok(result.errors?.staffRole);
    assert.doesNotMatch(
      JSON.stringify(result),
      /Private diagnostic|admin-token/,
    );
  }
  for (const message of [
    "Email is already registered.",
    "Identification number is already registered.",
  ]) {
    backend(administrator, 409, { message }, "staff");
    assert.equal((await registerStaffAction({}, staffForm())).message, message);
  }
  backend(administrator, 403, {}, "staff");
  assert.match(
    (await registerStaffAction({}, staffForm())).message!,
    /permission/,
  );
  backend(administrator, 500, { message: "Private diagnostic" }, "staff");
  assert.match(
    (await registerStaffAction({}, staffForm())).message!,
    /unavailable/,
  );
  backend(administrator, 201, {}, "staff");
  const fetchSession = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (new URL(String(url)).pathname === "/api/staff/register")
      throw new TypeError("Private diagnostic");
    return fetchSession(url, init);
  };
  assert.match(
    (await registerStaffAction({}, staffForm())).message!,
    /Unable to connect/,
  );
});

test("staff registration 401 uses Staff session recovery without retrying the POST", async () => {
  backend(null, 201, {}, "staff");
  refreshToken = "refresh-cookie";
  await assert.rejects(
    registerStaffAction({}, staffForm()),
    /REDIRECT:\/session\/refresh\?returnTo=%2Fadmin%2Fstaff/,
  );
  assert.equal(posted.length, 0);
  backend(administrator, 401, undefined, "staff");
  await assert.rejects(
    registerStaffAction({}, staffForm()),
    /REDIRECT:\/session\/refresh\?returnTo=%2Fadmin%2Fstaff/,
  );
  assert.equal(posted.length, 1);
});

const detailProfileId = "bc714ca2-714d-41fb-aa0d-69ca05afed10";

function detailsBackend(
  section: "doctors" | "staff",
  status: number,
  caller: unknown = administrator,
) {
  backend(caller);
  returnPath = `/admin/${section}?page=2`;
  const sessionFetch = globalThis.fetch;
  const requests: string[] = [];
  const item = {
    userId: "user",
    firstName: "Ana",
    lastName: "Perez",
    email: "ana@example.com",
    nationalIdentificationNumber: section === "doctors" ? "01234567" : null,
    employeeNumber: "EMP-000001",
    accountStatus: "Active",
    ...(section === "doctors"
      ? { doctorId: detailProfileId, medicalLicenseNumber: "MED-12345" }
      : { staffId: detailProfileId, staffRole: "Receptionist" }),
  };
  globalThis.fetch = async (url, init) => {
    const path = new URL(String(url)).pathname;
    if (path === "/api/auth/session") return sessionFetch(url, init);
    requests.push(path);
    assert.equal(path, `/api/${section}/${detailProfileId}`);
    assert.equal(init?.method, "GET");
    assert.equal(init?.cache, "no-store");
    assert.equal(
      (init?.headers as Record<string, string>).Authorization,
      "Bearer admin-token",
    );
    return Response.json(status === 200 ? item : { message: "Private diagnostic" }, {
      status,
    });
  };
  return { item, requests };
}

test("employee details load both profile types by profile ID", async () => {
  for (const section of ["doctors", "staff"] as const) {
    const { item, requests } = detailsBackend(section, 200);
    assert.deepEqual(await getEmployeeDetailsAction(section, detailProfileId), {
      data: item,
    });
    assert.deepEqual(requests, [`/api/${section}/${detailProfileId}`]);
  }
});

test("employee details reject inactive administrators and non-admin staff before loading data", async () => {
  for (const caller of [
    { ...administrator, accountStatus: 3 },
    { ...administrator, role: "Receptionist" },
    null,
  ]) {
    const { requests } = detailsBackend("staff", 200, caller);
    await assert.rejects(getEmployeeDetailsAction("staff", detailProfileId), {
      message: "NOT_FOUND",
    });
    assert.deepEqual(requests, []);
  }
});

test("employee details renew the session on 401 and show safe errors for 403 and 404", async () => {
  detailsBackend("staff", 401);
  await assert.rejects(getEmployeeDetailsAction("staff", detailProfileId), {
    message: "REDIRECT:/session/refresh?returnTo=%2Fadmin%2Fstaff%3Fpage%3D2",
  });

  for (const [status, message] of [
    [403, "You do not have permission to perform this action."],
    [404, "This profile could not be found."],
  ] as const) {
    detailsBackend("doctors", status);
    assert.deepEqual(await getEmployeeDetailsAction("doctors", detailProfileId), {
      message,
    });
  }
});


function editForm(nationalId: string) {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    firstName: "Ana",
    lastName: "Perez",
    email: "ana@example.com",
    nationalIdentificationNumber: nationalId,
    medicalLicenseNumber: "MED-98765",
    staffRole: "Administrator",
    password: "ignored",
  })) {
    form.set(key, value);
  }
  return form;
}

function editBackend(
  section: "doctors" | "staff",
  status = 204,
  existingId: string | null = "01234567",
  caller: unknown = administrator,
) {
  const { item } = detailsBackend(section, 200, caller);
  const detailFetch = globalThis.fetch;
  const methods: string[] = [];
  let body: Record<string, unknown> | undefined;
  globalThis.fetch = async (input, init) => {
    const path = new URL(String(input)).pathname;
    if (path === "/api/auth/session") return detailFetch(input, init);
    assert.equal(path, "/api/" + section + "/" + detailProfileId);
    assert.equal(init?.cache, "no-store");
    assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer admin-token");
    methods.push(init?.method ?? "");
    if (init?.method === "GET") {
      return Response.json({
        ...item,
        nationalIdentificationNumber: existingId,
        ...(status === 204 ? body : undefined),
      });
    }
    assert.equal(init?.method, "PUT");
    body = JSON.parse(String(init?.body));
    if (status === 204) return new Response(null, { status });
    return Response.json(
      status === 400
        ? { errors: { Email: ["Private diagnostic"] } }
        : { message: status === 409 ? "Email is already registered." : "Private diagnostic" },
      { status },
    );
  };
  return { methods, getBody: () => body };
}

test("employee edits send only allowed fields and reload detail after 204", async () => {
  for (const section of ["doctors", "staff"] as const) {
    const { methods, getBody } = editBackend(section);
    const result = await updateEmployeeDetailsAction(section, detailProfileId, editForm("00123456"));
    assert.deepEqual(methods, ["PUT", "GET"]);
    assert.deepEqual(getBody(), {
      firstName: "Ana",
      lastName: "Perez",
      email: "ana@example.com",
      nationalIdentificationNumber: "00123456",
      ...(section === "doctors" ? { medicalLicenseNumber: "MED-98765" } : {}),
    });
    assert.equal(result.saved, true);
    assert.equal(result.detail?.data?.nationalIdentificationNumber, "00123456");
  }
});

test("employee edits allow null only for a confirmed missing national ID", async () => {
  const legacy = editBackend("staff", 204, null);
  await updateEmployeeDetailsAction("staff", detailProfileId, editForm(""));
  assert.deepEqual(legacy.methods, ["GET", "PUT", "GET"]);
  assert.equal(legacy.getBody()?.nationalIdentificationNumber, null);

  const existing = editBackend("staff");
  const rejected = await updateEmployeeDetailsAction("staff", detailProfileId, editForm(""));
  assert.deepEqual(existing.methods, ["GET"]);
  assert.ok(rejected.errors?.nationalIdentificationNumber);

  const invalid = editBackend("staff");
  const malformed = await updateEmployeeDetailsAction("staff", detailProfileId, editForm(" 01234567"));
  assert.deepEqual(invalid.methods, []);
  assert.ok(malformed.errors?.nationalIdentificationNumber);
});

test("employee edits require an active administrator and preserve existing API error handling", async () => {
  const denied = editBackend("staff", 204, null, { ...administrator, accountStatus: 3 });
  await assert.rejects(updateEmployeeDetailsAction("staff", detailProfileId, editForm("01234567")), { message: "NOT_FOUND" });
  assert.deepEqual(denied.methods, []);

  for (const [status, message] of [
    [400, "Please check the highlighted fields."],
    [403, "You do not have permission to perform this action."],
    [404, "This profile could not be found."],
    [409, "Email is already registered."],
  ] as const) {
    const { methods } = editBackend("staff", status);
    const result = await updateEmployeeDetailsAction("staff", detailProfileId, editForm("01234567"));
    assert.equal(result.message, message);
    if (status === 400) assert.deepEqual(result.errors?.email, ["Check this field. The value was not accepted."]);
    assert.deepEqual(methods, ["PUT"]);
  }

  const expired = editBackend("staff", 401);
  await assert.rejects(updateEmployeeDetailsAction("staff", detailProfileId, editForm("01234567")), {
    message: "REDIRECT:/session/refresh?returnTo=%2Fadmin%2Fstaff%3Fpage%3D2",
  });
  assert.deepEqual(expired.methods, ["PUT"]);
});
