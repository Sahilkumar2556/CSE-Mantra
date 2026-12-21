 Supabase Admin Setup

## 1. Apply the database migration

In the Supabase dashboard, open **SQL Editor**, create a new query, paste the contents of `supabase/migrations/20261217010000_admin_content_schema.sql`, and run it.

The migration creates the university/course/semester/subject/resource tables, row-level security policies, and a private `cse-mantra-resources` Storage bucket. Public database reads are limited to published content; writes and draft reads require an admin account.

For published programming resources uploaded as files to appear on the public learning pages, also run `supabase/migrations/20261220161500_public_published_programming_files.sql` in the SQL Editor. It allows public access only to files referenced by published programming resources; files remain private otherwise.

To categorize video resources as One Shot, Playlist, or Revision, run `supabase/migrations/20261221190000_video_resource_categories.sql` in the SQL Editor before deploying the updated app. The category selector works for programming skills and university subjects. Existing videos remain uncategorized until you classify them from the Admin resources list; uncategorized videos are not shown in public category tabs.

## 2. Create the first admin account

1. In Supabase, open **Authentication → Users** and add an administrator using an email and a strong password.
2. Copy that user's UUID from the Users list.
3. In **SQL Editor**, run the following after replacing the UUID with the copied value:

```sql
insert into public.admin_users (user_id, role)
values ('REPLACE-WITH-AUTH-USER-UUID', 'admin')
on conflict (user_id) do update set role = excluded.role;
```

# category video


alter table public.resources
  add column if not exists video_category text;

alter table public.resources
  drop constraint if exists resources_video_category_check;

alter table public.resources
  add constraint resources_video_category_check
  check (
    (
      resource_type = 'video'
      and (
        video_category is null
        or video_category in ('one_shot', 'playlist', 'revision')
      )
    )
    or (
      resource_type <> 'video'
      and video_category is null
    )
  );

create index if not exists resources_published_video_category_idx
  on public.resources (programming_skill, video_category, sort_order)
  where resource_type = 'video' and status = 'published';


Public sign-up is not used by the admin portal. Add accounts through Supabase Authentication, then grant the `admin` or `editor` role through this table. Only an `admin` can grant or change roles; editors can manage learning content but cannot promote accounts.

## 3. Sign in

Start the app with `npm run dev`, then visit `/admin/login`. The dashboard checks the authenticated user and the `admin_users` role on the server. It also shows content counts to confirm that the database is reachable.

## Environment variables

The project reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from `.env.local`. Never put a Supabase `service_role` or secret key in a `NEXT_PUBLIC_` variable or in client-side code.

The Storage bucket is private. Files should be served to students through short-lived signed URLs after the resource is confirmed published.
