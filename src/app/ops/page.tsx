import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { isOpsEnabled, isOpsSession } from "@/lib/opsAuth";
import { isSheetConfigured, listJobs } from "@/lib/sheet";
import { JOB_STATUSES } from "@/lib/validation";
import { logout } from "./actions";
import { JobCard } from "./JobCard";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Jobs",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ status?: string }> };

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" className="wrap max-w-4xl py-8">
      <p className="font-[family-name:var(--font-sign)] text-[1.6rem] font-extrabold text-blue [font-stretch:70%] [font-variation-settings:'wdth'_70]">
        {site.businessName} jobs
      </p>
      <div className="mt-6">{children}</div>
    </main>
  );
}

export default async function OpsPage({ searchParams }: Props) {
  if (!isOpsEnabled()) {
    return (
      <Shell>
        <h1 className="text-[2rem]">Ops page is switched off</h1>
        <p className="mt-2 max-w-[60ch]">
          Set <code>OPS_PASSPHRASE</code> (at least 12 characters) in the server environment to turn it on.
        </p>
      </Shell>
    );
  }

  if (!(await isOpsSession())) {
    return (
      <Shell>
        <h1 className="mb-4 text-[2rem]">Log in to see jobs</h1>
        <LoginForm />
      </Shell>
    );
  }

  const { status } = await searchParams;
  const filter = JOB_STATUSES.find((s) => s === status) ?? null;

  if (!isSheetConfigured()) {
    return (
      <Shell>
        <h1 className="text-[2rem]">The job sheet is not connected</h1>
        <p className="mt-2 max-w-[60ch]">
          Set <code>SHEET_ENDPOINT_URL</code> and <code>SHEET_SHARED_SECRET</code> as described in the README. Until
          then, bookings arrive on WhatsApp only.
        </p>
      </Shell>
    );
  }

  const res = await listJobs(150);
  const jobs = res.ok ? res.data.filter((j) => !filter || j.status === filter) : [];

  return (
    <Shell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[2rem]">{filter ? `${filter} jobs` : "All jobs"}</h1>
        <form action={logout}>
          <button type="submit" className="link">
            Log out
          </button>
        </form>
      </div>
      <nav aria-label="Filter by status" className="mt-3 flex flex-wrap gap-2">
        {[null, ...JOB_STATUSES].map((s) => (
          <Link
            key={s ?? "all"}
            href={s ? `/ops?status=${s}` : "/ops"}
            aria-current={s === filter ? "page" : undefined}
            className={`rounded-full px-3.5 py-1.5 text-[0.95rem] font-semibold ${
              s === filter ? "bg-blue text-white" : "bg-white text-blue shadow-[inset_0_0_0_2px_var(--color-line)]"
            }`}
          >
            {s ?? "All"}
          </Link>
        ))}
      </nav>

      {!res.ok && (
        <p role="alert" className="error mt-6">
          Could not load jobs from the sheet ({res.error}). Check the Apps Script deployment and the shared secret.
        </p>
      )}
      {res.ok && jobs.length === 0 && (
        <p className="mt-6 text-muted">No jobs here yet. New bookings appear at the top.</p>
      )}
      <div className="mt-6 grid gap-4">
        {jobs.map((job) => (
          <JobCard key={job.jobId} job={job} />
        ))}
      </div>
    </Shell>
  );
}
