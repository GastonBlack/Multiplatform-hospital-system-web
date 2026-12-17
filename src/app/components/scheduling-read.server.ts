import "server-only";
import { accountRequestError } from "./account-change.server";

export async function readScheduling<T>(request: () => Promise<T>, path: string) {
  try {
    return { data: await request() };
  } catch (error) {
    return { error: accountRequestError(error, path, "The requested record could not be found.") };
  }
}
