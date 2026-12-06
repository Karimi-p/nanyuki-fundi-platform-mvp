"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  OPS_COOKIE,
  checkPassphrase,
  isOpsSession,
  makeSessionValue,
  sessionCookieOptions,
} from "@/lib/opsAuth";
import { clientIp, opsLoginLimiter } from "@/lib/rateLimit";
import { updateJob } from "@/lib/sheet";
import { jobUpdateSchema } from "@/lib/validation";

export type LoginState = { error: string | null };

export async function login(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const h = await headers();
  if (!opsLoginLimiter.hit(clientIp(h))) return { error: "Too many attempts. Wait 15 minutes and try again." };

  const input = fd.get("passphrase");
  if (typeof input !== "string" || !checkPassphrase(input)) return { error: "That passphrase is not right." };

  const value = makeSessionValue();
  if (!value) return { error: "Ops access is not set up on the server." };
  (await cookies()).set(OPS_COOKIE, value, sessionCookieOptions);
  redirect("/ops");
}

export async function logout(): Promise<void> {
  (await cookies()).delete({ name: OPS_COOKIE, path: "/ops" });
  redirect("/ops");
}

export type UpdateState = { status: "idle" | "saved" | "error"; message?: string };

export async function saveJobUpdate(_prev: UpdateState, fd: FormData): Promise<UpdateState> {
  if (!(await isOpsSession())) return { status: "error", message: "Your session ended. Reload the page and log in again." };

  const parsed = jobUpdateSchema.safeParse({
    jobId: fd.get("jobId"),
    status: fd.get("status"),
    assignedFundi: fd.get("assignedFundi") ?? undefined,
    price: fd.get("price") ?? undefined,
    paid: fd.get("paid"),
  });
  if (!parsed.success) return { status: "error", message: "Check the values: price must be a whole number of shillings." };

  const res = await updateJob(parsed.data);
  if (!res.ok) return { status: "error", message: `The sheet did not save the change (${res.error}).` };

  revalidatePath("/ops");
  return { status: "saved" };
}
