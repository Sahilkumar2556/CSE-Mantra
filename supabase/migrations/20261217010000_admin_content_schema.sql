create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create table if not exists public.universities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities (id) on delete cascade,
  slug text not null,
  name text not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (university_id, slug)
);

create table if not exists public.semesters (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  semester_number smallint not null check (semester_number between 1 and 8),
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, semester_number)
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references public.semesters (id) on delete cascade,
  code text,
  name text not null,
  subject_type text,
  credits numeric(5, 2),
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  source_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid references public.subjects (id) on delete cascade,
  programming_skill text check (
    programming_skill in ('C', 'C++', 'Python', 'Java', 'JavaScript', 'HTML', 'CSS', 'SQL', 'React')
  ),
  dsa_topic text,
  resource_type text not null check (resource_type in ('syllabus', 'notes', 'video', 'pyq', 'other')),
  title text not null,
  description text,
  storage_path text,
  external_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (num_nonnulls(subject_id, programming_skill, dsa_topic) = 1),
  check (num_nonnulls(storage_path, external_url) = 1),
  check (external_url is null or external_url ~ '^https://')
);

create index if not exists courses_university_id_idx on public.courses (university_id);
create index if not exists semesters_course_id_idx on public.semesters (course_id);
create index if not exists subjects_semester_id_idx on public.subjects (semester_id);
create index if not exists resources_subject_id_idx on public.resources (subject_id);
create index if not exists resources_programming_skill_idx on public.resources (programming_skill);
create index if not exists resources_dsa_topic_idx on public.resources (dsa_topic);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists universities_set_updated_at on public.universities;
create trigger universities_set_updated_at
  before update on public.universities
  for each row execute function public.set_updated_at();

drop trigger if exists courses_set_updated_at on public.courses;
create trigger courses_set_updated_at
  before update on public.courses
  for each row execute function public.set_updated_at();

drop trigger if exists semesters_set_updated_at on public.semesters;
create trigger semesters_set_updated_at
  before update on public.semesters
  for each row execute function public.set_updated_at();

drop trigger if exists subjects_set_updated_at on public.subjects;
create trigger subjects_set_updated_at
  before update on public.subjects
  for each row execute function public.set_updated_at();

drop trigger if exists resources_set_updated_at on public.resources;
create trigger resources_set_updated_at
  before update on public.resources
  for each row execute function public.set_updated_at();

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users as admins
    where admins.user_id = (select auth.uid())
      and admins.role = 'admin'
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users as admins
    where admins.user_id = (select auth.uid())
      and admins.role in ('admin', 'editor')
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_super_admin() to authenticated;

alter table public.admin_users enable row level security;
alter table public.universities enable row level security;
alter table public.courses enable row level security;
alter table public.semesters enable row level security;
alter table public.subjects enable row level security;
alter table public.resources enable row level security;

grant select on public.admin_users to authenticated;
grant insert, update, delete on public.admin_users to authenticated;
grant select on public.universities, public.courses, public.semesters, public.subjects, public.resources to anon, authenticated;
grant insert, update, delete on public.universities, public.courses, public.semesters, public.subjects, public.resources to authenticated;

drop policy if exists "Admins manage admin users" on public.admin_users;
create policy "Admins manage admin users"
  on public.admin_users for all to authenticated
  using ((select public.is_super_admin()))
  with check ((select public.is_super_admin()));

drop policy if exists "Users read their own admin role" on public.admin_users;
create policy "Users read their own admin role"
  on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Public read published universities" on public.universities;
create policy "Public read published universities"
  on public.universities for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));
drop policy if exists "Admins manage universities" on public.universities;
create policy "Admins manage universities"
  on public.universities for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Public read published courses" on public.courses;
create policy "Public read published courses"
  on public.courses for select to anon, authenticated
  using (
    (status = 'published' and exists (
      select 1 from public.universities
      where universities.id = courses.university_id and universities.status = 'published'
    ))
    or (select public.is_admin())
  );
drop policy if exists "Admins manage courses" on public.courses;
create policy "Admins manage courses"
  on public.courses for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Public read published semesters" on public.semesters;
create policy "Public read published semesters"
  on public.semesters for select to anon, authenticated
  using (
    (status = 'published' and exists (
      select 1
      from public.courses
      join public.universities on universities.id = courses.university_id
      where courses.id = semesters.course_id
        and courses.status = 'published'
        and universities.status = 'published'
    ))
    or (select public.is_admin())
  );
drop policy if exists "Admins manage semesters" on public.semesters;
create policy "Admins manage semesters"
  on public.semesters for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Public read published subjects" on public.subjects;
create policy "Public read published subjects"
  on public.subjects for select to anon, authenticated
  using (
    (status = 'published' and exists (
      select 1
      from public.semesters
      join public.courses on courses.id = semesters.course_id
      join public.universities on universities.id = courses.university_id
      where semesters.id = subjects.semester_id
        and semesters.status = 'published'
        and courses.status = 'published'
        and universities.status = 'published'
    ))
    or (select public.is_admin())
  );
drop policy if exists "Admins manage subjects" on public.subjects;
create policy "Admins manage subjects"
  on public.subjects for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Public read published resources" on public.resources;
create policy "Public read published resources"
  on public.resources for select to anon, authenticated
  using (
    status = 'published'
    and (
      (subject_id is not null and exists (
        select 1
        from public.subjects
        join public.semesters on semesters.id = subjects.semester_id
        join public.courses on courses.id = semesters.course_id
        join public.universities on universities.id = courses.university_id
        where subjects.id = resources.subject_id
          and subjects.status = 'published'
          and semesters.status = 'published'
          and courses.status = 'published'
          and universities.status = 'published'
      ))
      or programming_skill is not null
      or dsa_topic is not null
    )
  );
drop policy if exists "Admins read all resources" on public.resources;
create policy "Admins read all resources"
  on public.resources for select to authenticated
  using ((select public.is_admin()));
drop policy if exists "Admins insert resources" on public.resources;
create policy "Admins insert resources"
  on public.resources for insert to authenticated
  with check ((select public.is_admin()));
drop policy if exists "Admins update resources" on public.resources;
create policy "Admins update resources"
  on public.resources for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
drop policy if exists "Admins delete resources" on public.resources;
create policy "Admins delete resources"
  on public.resources for delete to authenticated
  using ((select public.is_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cse-mantra-resources',
  'cse-mantra-resources',
  false,
  52428800,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins read resource files" on storage.objects;
create policy "Admins read resource files"
  on storage.objects for select to authenticated
  using (bucket_id = 'cse-mantra-resources' and (select public.is_admin()));
drop policy if exists "Admins upload resource files" on storage.objects;
create policy "Admins upload resource files"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'cse-mantra-resources' and (select public.is_admin()));
drop policy if exists "Admins update resource files" on storage.objects;
create policy "Admins update resource files"
  on storage.objects for update to authenticated
  using (bucket_id = 'cse-mantra-resources' and (select public.is_admin()))
  with check (bucket_id = 'cse-mantra-resources' and (select public.is_admin()));
drop policy if exists "Admins delete resource files" on storage.objects;
create policy "Admins delete resource files"
  on storage.objects for delete to authenticated
  using (bucket_id = 'cse-mantra-resources' and (select public.is_admin()));
