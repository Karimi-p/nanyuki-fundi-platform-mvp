"use client";

import { useActionState } from "react";
import { type LoginState, login } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: null } satisfies LoginState);
  return (
    <form action={action} className="grid max-w-sm gap-4">
      <div className="field">
        <label htmlFor="passphrase" className="label">
          Passphrase
        </label>
        <input
          id="passphrase"
          name="passphrase"
          type="password"
          autoComplete="current-password"
          required
          className="input"
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "passphrase-error" : undefined}
        />
        {state.error && (
          <p id="passphrase-error" className="error" role="alert">
            {state.error}
          </p>
        )}
      </div>
      <button type="submit" disabled={pending} className="btn btn-blue justify-self-start">
        {pending ? "Checking…" : "Open jobs"}
      </button>
    </form>
  );
}
