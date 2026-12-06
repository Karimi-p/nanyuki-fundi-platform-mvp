"use client";

import { type FormEvent, startTransition, useActionState, useEffect, useRef } from "react";
import { type ApplicationState, submitApplication } from "@/app/actions";
import { type Lang, SERVICE_SLUGS } from "@/config/site";
import { ChatIcon } from "@/components/Icons";
import { getDict } from "@/lib/i18n";

const initial: ApplicationState = { status: "idle" };

export function ApplicationForm({ lang, areas }: { lang: Lang; areas: readonly string[] }) {
  const t = getDict(lang);
  const [state, formAction, pending] = useActionState(submitApplication, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const errors = state.status === "error" ? state.errors : {};

  useEffect(() => {
    if (state.status === "ok") doneRef.current?.focus();
    if (state.status === "error") formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => formAction(fd));
  }

  if (state.status === "ok") {
    return (
      <div className="grid gap-4 rounded-lg border-2 border-blue bg-white p-5" role="status">
        <h2 ref={doneRef} tabIndex={-1} className="text-[1.9rem]">
          {t.join.successTitle}
        </h2>
        <p data-testid="application-ref">{t.join.successBody(state.ref)}</p>
        {!state.saved && state.whatsappUrl && (
          <>
            <p>{t.join.successFallback}</p>
            <a href={state.whatsappUrl} className="btn btn-wa justify-self-start">
              <ChatIcon className="size-5" />
              {t.book.openWhatsApp}
            </a>
          </>
        )}
      </div>
    );
  }

  const err = (name: string) =>
    errors[name] ? { "aria-invalid": true as const, "aria-describedby": `${name}-error` } : {};
  const errText = (name: string) => {
    const key = errors[name];
    return key ? (
      <p id={`${name}-error`} className="error">
        {t.errors[key]}
      </p>
    ) : null;
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} action={formAction} noValidate className="grid gap-5">
      <input type="hidden" name="lang" value={lang} />
      <div className="hp" aria-hidden="true">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="field content-start">
          <label htmlFor="name" className="label">
            {t.join.name}
          </label>
          <input id="name" name="name" required autoComplete="name" maxLength={60} className="input" {...err("name")} />
          {errText("name")}
        </div>
        <div className="field content-start">
          <label htmlFor="phone" className="label">
            {t.join.phone}
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            maxLength={20}
            className="input"
            {...err("phone")}
          />
          {errText("phone")}
        </div>
      </div>

      <fieldset className="grid gap-2" {...(errors.trades ? { "aria-describedby": "trades-error" } : {})}>
        <legend className="label mb-2">{t.join.trades}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {SERVICE_SLUGS.map((slug, i) => (
            <label key={slug} className="choice">
              <input
                type="checkbox"
                name="trades"
                value={slug}
                {...(i === 0 && errors.trades ? { "aria-invalid": true as const } : {})}
              />
              <span>{t.services[slug].name}</span>
            </label>
          ))}
        </div>
        {errText("trades")}
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="field content-start">
          <label htmlFor="area" className="label">
            {t.join.area}
          </label>
          <select id="area" name="area" required defaultValue="" className="input" {...err("area")}>
            <option value="" disabled>
              {t.book.areaPlaceholder}
            </option>
            {areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          {errText("area")}
        </div>
        <div className="field content-start">
          <label htmlFor="years" className="label">
            {t.join.years}
          </label>
          <input
            id="years"
            name="years"
            type="number"
            inputMode="numeric"
            min={0}
            max={50}
            required
            className="input"
            {...err("years")}
          />
          {errText("years")}
        </div>
      </div>

      <fieldset className="grid gap-2">
        <legend className="label mb-2">{t.join.hasId}</legend>
        <div className="flex flex-wrap gap-2">
          {(["yes", "no"] as const).map((v, i) => (
            <label key={v} className="choice min-w-28">
              <input type="radio" name="hasId" value={v} {...(i === 0 && errors.hasId ? { "aria-invalid": true as const } : {})} />
              <span>{v === "yes" ? t.join.yes : t.join.no}</span>
            </label>
          ))}
        </div>
        {errText("hasId")}
      </fieldset>

      <div className="field">
        <label htmlFor="reference" className="label">
          {t.join.reference}
        </label>
        <input
          id="reference"
          name="reference"
          maxLength={120}
          className="input"
          aria-describedby="reference-hint"
          {...err("reference")}
        />
        <p id="reference-hint" className="hint">
          {t.join.referenceHint}
        </p>
        {errText("reference")}
      </div>

      <div className="field">
        <label htmlFor="notes" className="label">
          {t.join.notes}
        </label>
        <textarea id="notes" name="notes" maxLength={600} className="input" aria-describedby="notes-hint" {...err("notes")} />
        <p id="notes-hint" className="hint">
          {t.join.notesHint}
        </p>
        {errText("notes")}
      </div>

      {state.status === "error" && (
        <p role="alert" className="error rounded-md bg-white p-3 shadow-[inset_0_0_0_2px_var(--color-danger)]">
          {t.errors[state.formError]}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn btn-blue w-full sm:w-auto sm:justify-self-start">
        {pending ? t.join.sending : t.join.submit}
      </button>
    </form>
  );
}
