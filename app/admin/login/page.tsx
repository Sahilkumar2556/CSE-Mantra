import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "../LoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In | CSE Mantra",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  return (
    <main className="admin-page">
      <section className="admin-card">
        <p className="eyebrow"><span className="eyebrow-dot" /> ADMIN PORTAL</p>
        <h1>Sign in to <span>continue.</span></h1>
        <p className="admin-description">Use the administrator account created in your Supabase project.</p>
        <LoginForm />
        <Link className="admin-back-link admin-login-back" href="/">Back to CSE Mantra</Link>
      </section>
    </main>
  );
}
