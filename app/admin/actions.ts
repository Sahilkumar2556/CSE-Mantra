"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../lib/supabase/server";

export type LoginState = {
  error?: string;
} | null;

function getSignInErrorMessage(code: string | undefined) {
  switch (code) {
    case "invalid_credentials":
      return "Email or password is incorrect. Use the credentials for the user created in Supabase Authentication.";
    case "email_not_confirmed":
      return "This email is not confirmed yet. Confirm the user in Supabase Authentication → Users, then try again.";
    case "email_provider_disabled":
      return "Email/password sign-in is disabled. Enable the Email provider in Supabase Authentication settings.";
    case "over_request_rate_limit":
      return "There have been too many sign-in attempts. Wait a few minutes, then try again.";
    case "user_banned":
      return "This account is disabled. Check its status in Supabase Authentication → Users.";
    default:
      return "Sign-in failed. Check your Supabase Auth settings and try again.";
  }
}

export async function signInAction(
  _previousState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return { error: "Enter your email and password." };
  }

  const supabase = await createSupabaseServerClient({ writable: true });
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.user) {
    return { error: getSignInErrorMessage(error?.code) };
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("role")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (adminError || !admin) {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      throw new Error("Could not end a session without admin access.", { cause: signOutError });
    }

    if (adminError) {
      return { error: "Admin access could not be verified. Confirm the database setup and try again." };
    }

    return { error: "This account does not have admin access." };
  }

  redirect("/admin");
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient({ writable: true });
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error("Could not sign out of the admin portal.", { cause: error });
  }

  redirect("/admin/login");
}
