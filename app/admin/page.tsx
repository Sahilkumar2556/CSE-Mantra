import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { signOutAction } from "./actions";
import AdminWorkspace, {
  type CourseRow,
  type ResourceRow,
  type SemesterRow,
  type SubjectRow,
  type UniversityRow,
} from "./AdminWorkspace";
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

  const [universitiesResult, coursesResult, semestersResult, subjectsResult, resourcesResult] =
    await Promise.all([
      supabase
        .from("universities")
        .select("id, slug, name, status, sort_order")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("courses")
        .select("id, university_id, slug, name, status, sort_order")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("semesters")
        .select("id, course_id, semester_number, status, sort_order")
        .order("semester_number", { ascending: true }),
      supabase
        .from("subjects")
        .select("id, semester_id, code, name, subject_type, credits, source_notes, status, sort_order")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("resources")
        .select(
          "id, subject_id, programming_skill, dsa_topic, resource_type, video_category, title, description, storage_path, external_url, status, sort_order"
        )
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
    ]);

  const queryResults = [
    universitiesResult,
    coursesResult,
    semestersResult,
    subjectsResult,
    resourcesResult,
  ];
  const queryError = queryResults.find((result) => result.error);

  if (queryError?.error) {
    throw new Error("Could not load content from Supabase.", { cause: queryError.error });
  }

  const universities = (universitiesResult.data ?? []) as UniversityRow[];
  const courses = (coursesResult.data ?? []) as CourseRow[];
  const semesters = (semestersResult.data ?? []) as SemesterRow[];
  const subjects = (subjectsResult.data ?? []) as SubjectRow[];
  const resources = (resourcesResult.data ?? []) as ResourceRow[];

  const contentCounts = [
    { label: "Universities", count: universities.length },
    { label: "Courses", count: courses.length },
    { label: "Subjects", count: subjects.length },
    { label: "Resources", count: resources.length },
  ];

  return (
    <section className="admin-dashboard">
      <header className="admin-dashboard-header">
        <div>
          <p className="eyebrow"><span className="eyebrow-dot" /> ADMIN PORTAL</p>
          <h1>Welcome to <span>CSE Mantra.</span></h1>
          <p className="admin-description">Manage universities, courses, semesters, subjects, and study resources.</p>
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
              <strong>{count}</strong>
            </article>
          ))}
        </div>

        <AdminWorkspace
          universities={universities}
          courses={courses}
          semesters={semesters}
          subjects={subjects}
          resources={resources}
        />
      </section>
    </section>
  );
}
