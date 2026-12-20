import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { signOutAction } from "./actions";
import { createSupabaseServerClient } from "../lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin Dashboard | CSE Mantra",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <main className="admin-page">
      <Suspense fallback={<p className="admin-loading">Loading admin workspace...</p>}>
        <AdminDashboard />
      </Suspense>
    </main>
  );
}

async function AdminDashboard() {
  await connection();
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError && userError.name !== "AuthSessionMissingError") {
    throw new Error("Could not verify the current Supabase session.", { cause: userError });
  }

  if (!user) {
    redirect("/admin/login");
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) {
    throw new Error("Could not verify admin permissions. Apply the Supabase database setup first.", {
      cause: adminError,
    });
  }

  if (!admin) {
    return (
      <section className="admin-card">
        <p className="eyebrow"><span className="eyebrow-dot" /> ACCESS REQUIRED</p>
        <h1>Admin access <span>not enabled.</span></h1>
        <p>Your account is signed in, but it has not been added to the admin allowlist in Supabase.</p>
        <form action={signOutAction}>
          <button className="button button-primary" type="submit">Sign out</button>
        </form>
      </section>
    );
  }

  const [universities, courses, subjects, resources] = await Promise.all([
    supabase.from("universities").select("*", { count: "exact", head: true }),
    supabase.from("courses").select("*", { count: "exact", head: true }),
    supabase.from("subjects").select("*", { count: "exact", head: true }),
    supabase.from("resources").select("*", { count: "exact", head: true }),
  ]);
  const counts = [universities, courses, subjects, resources];
  const countError = counts.find((result) => result.error);

  if (countError?.error) {
    throw new Error("Could not load content totals from Supabase.", { cause: countError.error });
  }

  const contentCounts = [
    { label: "Universities", count: universities.count },
    { label: "Courses", count: courses.count },
    { label: "Subjects", count: subjects.count },
    { label: "Resources", count: resources.count },
  ];

  return (
    <section className="admin-dashboard">
      <header className="admin-dashboard-header">
        <div>
          <p className="eyebrow"><span className="eyebrow-dot" /> ADMIN PORTAL</p>
          <h1>Welcome to <span>CSE Mantra.</span></h1>
          <p className="admin-description">Your content workspace is connected to Supabase.</p>
        </div>
        <form action={signOutAction}>
          <button className="admin-secondary-button" type="submit">Sign out</button>
        </form>
      </header>

      <div className="admin-account">
        <span className="admin-account-label">SIGNED IN AS</span>
        <span className="admin-account-email">{user.email}</span>
        <span className="admin-role-badge">{admin.role}</span>
      </div>

      <section className="admin-content-section" aria-labelledby="admin-content-heading">
        <div className="admin-section-heading">
          <div>
            <span className="admin-account-label">CONTENT OVERVIEW</span>
            <h2 id="admin-content-heading">Your workspace</h2>
          </div>
          <Link href="/" className="admin-back-link">View website <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="admin-stat-grid">
          {contentCounts.map(({ label, count }) => (
            <article className="admin-stat-card" key={label}>
              <span>{label}</span>
              <strong>{count ?? 0}</strong>
            </article>
          ))}
        </div>
        <p className="admin-next-step">Database is ready. Content editing and file upload tools can be added next.</p>
      </section>
    </section>
  );
}
