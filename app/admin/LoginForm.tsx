"use client";

import { useActionState } from "react";
import { signInAction } from "./actions";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(signInAction, null);

  return (
    <form className="admin-login-form" action={formAction}>
      <label htmlFor="admin-email">Email</label>
      <input
        id="admin-email"
        name="email"
        type="email"
        autoComplete="username"
        required
      />
      <label htmlFor="admin-password">Password</label>
      <input
        id="admin-password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      {state?.error && <p className="admin-form-error" role="alert">{state.error}</p>}
      <button className="button button-primary admin-login-submit" type="submit" disabled={pending}>
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
