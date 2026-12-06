"use client";

import { useActionState, useState } from "react";
import { ChatIcon } from "@/components/Icons";
import { buildFundiJobMessage, whatsappLink } from "@/lib/messages";
import { extractKenyanPhone } from "@/lib/phone";
import { JOB_STATUSES, type JobRow } from "@/lib/validation";
import { saveJobUpdate, type UpdateState } from "./actions";

const statusTone: Record<string, string> = {
  New: "bg-yellow text-blue-deep",
  Confirmed: "bg-sky text-blue",
  Assigned: "bg-blue text-white",
  Done: "bg-wa text-white",
  Cancelled: "bg-line text-ink",
};

export function JobCard({ job }: { job: JobRow }) {
  const [state, action, pending] = useActionState(saveJobUpdate, { status: "idle" } satisfies UpdateState);
  const [fundi, setFundi] = useState(job.assignedFundi);
  const [price, setPrice] = useState(job.price);

  const fundiPhone = extractKenyanPhone(fundi);
  const sendLink = fundiPhone ? whatsappLink(fundiPhone, buildFundiJobMessage({ ...job, price })) : null;
  const customerTel = extractKenyanPhone(job.phone);
  const id = job.jobId;

  return (
    <article className="grid gap-4 rounded-lg border-2 border-line bg-white p-4" aria-labelledby={`${id}-title`}>
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id={`${id}-title`} className="text-[1.4rem]">
            {job.service}
          </h2>
          <p className="text-[0.9rem] text-muted">
            {id}, received {job.timestamp}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-[0.85rem] font-bold ${statusTone[job.status] ?? "bg-sky text-ink"}`}>
          {job.status || "New"}
        </span>
      </header>

      <dl className="grid gap-x-4 gap-y-1.5 text-[0.95rem] sm:grid-cols-[8rem_1fr]">
        <dt className="font-bold">Customer</dt>
        <dd>
          {job.customer}
          {customerTel ? (
            <>
              {", "}
              <a className="link" href={`tel:+${customerTel}`}>
                {job.phone}
              </a>
            </>
          ) : (
            `, ${job.phone}`
          )}
        </dd>
        <dt className="font-bold">Area</dt>
        <dd>{job.area}</dd>
        <dt className="font-bold">When</dt>
        <dd>{job.when}</dd>
        <dt className="font-bold">Details</dt>
        <dd className="whitespace-pre-line">{job.description}</dd>
        {job.photo && (
          <>
            <dt className="font-bold">Photo</dt>
            <dd>
              <a className="link" href={job.photo} target="_blank" rel="noopener noreferrer">
                Open in Drive
              </a>
            </dd>
          </>
        )}
      </dl>

      <form action={action} className="grid gap-3 border-t-2 border-sky pt-4 sm:grid-cols-2">
        <input type="hidden" name="jobId" value={id} />
        <div className="field">
          <label className="label" htmlFor={`${id}-status`}>
            Status
          </label>
          <select id={`${id}-status`} name="status" defaultValue={job.status || "New"} className="input">
            {JOB_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="label" htmlFor={`${id}-paid`}>
            Paid
          </label>
          <select id={`${id}-paid`} name="paid" defaultValue={job.paid === "Yes" ? "Yes" : "No"} className="input">
            <option>No</option>
            <option>Yes</option>
          </select>
        </div>
        <div className="field">
          <label className="label" htmlFor={`${id}-fundi`}>
            Assigned fundi
          </label>
          <input
            id={`${id}-fundi`}
            name="assignedFundi"
            value={fundi}
            onChange={(e) => setFundi(e.target.value)}
            placeholder="Name and phone, e.g. Otieno 0712 345 678"
            maxLength={80}
            className="input"
          />
        </div>
        <div className="field">
          <label className="label" htmlFor={`${id}-price`}>
            Price (KES)
          </label>
          <input
            id={`${id}-price`}
            name="price"
            inputMode="numeric"
            pattern="\d*"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            maxLength={7}
            className="input"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button type="submit" disabled={pending} className="btn btn-blue min-h-11 py-2">
            {pending ? "Saving…" : "Save changes"}
          </button>
          {sendLink ? (
            <a href={sendLink} target="_blank" rel="noopener noreferrer" className="btn btn-wa min-h-11 py-2">
              <ChatIcon className="size-5" />
              Send to fundi on WhatsApp
            </a>
          ) : (
            <span className="hint">Add the fundi&apos;s phone number to send them the job.</span>
          )}
          <span aria-live="polite" className={state.status === "error" ? "error" : "font-semibold text-wa"}>
            {state.status === "saved" ? "Saved" : state.status === "error" ? state.message : ""}
          </span>
        </div>
      </form>
    </article>
  );
}
