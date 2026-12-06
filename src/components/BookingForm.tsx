"use client";

import { type FormEvent, startTransition, useActionState, useEffect, useRef, useState } from "react";
import { submitBooking, type BookingState } from "@/app/actions";
import { type Lang, SERVICE_SLUGS, type ServiceSlug } from "@/config/site";
import { ChatIcon } from "@/components/Icons";
import { getDict } from "@/lib/i18n";
import { shrinkImage } from "@/lib/shrinkImage";
import { AREA_OTHER, TIME_WINDOWS } from "@/lib/validation";

type Props = {
  lang: Lang;
  areas: readonly string[];
  defaultService: ServiceSlug | "";
  whatsappEnabled: boolean;
  minDate: string;
  maxDate: string;
};

const initial: BookingState = { status: "idle" };

export function BookingForm({ lang, areas, defaultService, whatsappEnabled, minDate, maxDate }: Props) {
  const t = getDict(lang);
  const [state, formAction, pending] = useActionState(submitBooking, initial);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  const errors = state.status === "error" ? state.errors : {};

  useEffect(() => {
    if (state.status === "ok") {
      doneRef.current?.focus();
      if (state.whatsappUrl) window.location.assign(state.whatsappUrl);
    } else if (state.status === "error") {
      const first = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      first?.focus();
    }
  }, [state]);

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.url);
  }, [photo]);

  async function onPhoto(file: File | undefined) {
    if (!file) return setPhoto(null);
    setPhotoBusy(true);
    try {
      const blob = await shrinkImage(file);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setPhoto(null);
      if (fileRef.current) fileRef.current.value = "";
    } finally {
      setPhotoBusy(false);
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.delete("photo");
    if (photo) fd.set("photo", photo.blob, "photo.jpg");
    startTransition(() => formAction(fd));
  }

  if (state.status === "ok") {
    return (
      <div className="grid gap-4 rounded-lg border-2 border-blue bg-white p-5" role="status">
        <h2 ref={doneRef} tabIndex={-1} className="text-[1.9rem]">
          {t.book.successTitle}
        </h2>
        <p className="text-[1.1rem] font-bold" data-testid="job-ref">
          {t.book.successRef(state.jobId)}
        </p>
        <p>{state.whatsappUrl ? t.book.successWhatsApp : t.book.successNoWhatsApp}</p>
        {state.whatsappUrl && state.hasPhoto && <p>{t.book.successPhoto}</p>}
        <div className="flex flex-wrap gap-3">
          {state.whatsappUrl && (
            <a href={state.whatsappUrl} className="btn btn-wa">
              <ChatIcon className="size-5" />
              {t.book.openWhatsApp}
            </a>
          )}
          <a href={`/${lang}/book`} className="btn btn-ghost">
            {t.book.another}
          </a>
        </div>
      </div>
    );
  }

  const err = (name: string) =>
    errors[name]
      ? { "aria-invalid": true as const, "aria-describedby": `${name}-error` }
      : { "aria-invalid": false as const };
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

      <div className="field">
        <label htmlFor="service" className="label">
          {t.book.service}
        </label>
        <select id="service" name="service" required defaultValue={defaultService} className="input" {...err("service")}>
          <option value="" disabled>
            {t.book.servicePlaceholder}
          </option>
          {SERVICE_SLUGS.map((slug) => (
            <option key={slug} value={slug}>
              {t.services[slug].name}
            </option>
          ))}
        </select>
        {errText("service")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="field content-start">
          <label htmlFor="area" className="label">
            {t.book.area}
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
            <option value={AREA_OTHER}>{t.book.areaOther}</option>
          </select>
          {errText("area")}
        </div>
        <div className="field content-start">
          <label htmlFor="landmark" className="label">
            {t.book.landmark}
          </label>
          <input
            id="landmark"
            name="landmark"
            maxLength={120}
            className="input"
            aria-describedby="landmark-hint"
            {...err("landmark")}
          />
          <p id="landmark-hint" className="hint">
            {t.book.landmarkHint}
          </p>
          {errText("landmark")}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="field content-start">
          <label htmlFor="date" className="label">
            {t.book.date}
          </label>
          <input id="date" name="date" type="date" required min={minDate} max={maxDate} className="input" {...err("date")} />
          {errText("date")}
        </div>
        <div className="field content-start">
          <label htmlFor="time" className="label">
            {t.book.time}
          </label>
          <select id="time" name="time" required defaultValue="morning" className="input" {...err("time")}>
            {TIME_WINDOWS.map((w) => (
              <option key={w} value={w}>
                {t.book.timeOptions[w]}
              </option>
            ))}
          </select>
          {errText("time")}
        </div>
      </div>

      <div className="field">
        <label htmlFor="description" className="label">
          {t.book.description}
        </label>
        <p id="description-hint" className="hint">
          {t.book.descriptionHint}
        </p>
        <textarea
          id="description"
          name="description"
          required
          minLength={10}
          maxLength={600}
          className="input"
          {...err("description")}
          aria-describedby={errors.description ? "description-hint description-error" : "description-hint"}
        />
        {errText("description")}
      </div>

      <div className="field">
        <label htmlFor="photo" className="label">
          {t.book.photo}
        </label>
        <p id="photo-hint" className="hint">
          {t.book.photoHint}
        </p>
        <input
          ref={fileRef}
          id="photo"
          name="photo"
          type="file"
          accept="image/*"
          aria-describedby="photo-hint"
          onChange={(e) => void onPhoto(e.currentTarget.files?.[0])}
          className="block w-full max-w-full text-[0.95rem] file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-sky file:px-4 file:font-bold file:text-blue"
        />
        {photo && (
          <div className="mt-2 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
            <img src={photo.url} alt="" className="size-20 rounded-md object-cover" />
            <button
              type="button"
              className="link"
              onClick={() => {
                setPhoto(null);
                if (fileRef.current) fileRef.current.value = "";
              }}
            >
              {t.book.photoRemove}
            </button>
          </div>
        )}
        {errText("photo")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="field content-start">
          <label htmlFor="name" className="label">
            {t.book.name}
          </label>
          <input id="name" name="name" required autoComplete="name" maxLength={60} className="input" {...err("name")} />
          {errText("name")}
        </div>
        <div className="field content-start">
          <label htmlFor="phone" className="label">
            {t.book.phone}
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
            aria-describedby={errors.phone ? "phone-hint phone-error" : "phone-hint"}
          />
          <p id="phone-hint" className="hint">
            {t.book.phoneHint}
          </p>
          {errText("phone")}
        </div>
      </div>

      {state.status === "error" && (
        <p role="alert" className="error rounded-md bg-white p-3 shadow-[inset_0_0_0_2px_var(--color-danger)]">
          {t.errors[state.formError]}
        </p>
      )}

      <div className="grid gap-3">
        <button
          type="submit"
          disabled={pending || photoBusy}
          className={`btn w-full sm:w-auto sm:justify-self-start ${whatsappEnabled ? "btn-wa" : "btn-blue"}`}
        >
          {whatsappEnabled && <ChatIcon className="size-5" />}
          {pending ? t.book.sending : whatsappEnabled ? t.book.submit : t.book.submitNoWhatsApp}
        </button>
        {whatsappEnabled && <p className="hint">{t.book.whatNext}</p>}
      </div>
    </form>
  );
}
