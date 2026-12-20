drop policy if exists "Public read published programming resource files" on storage.objects;
create policy "Public read published programming resource files"
  on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'cse-mantra-resources'
    and exists (
      select 1
      from public.resources
      where resources.storage_path = storage.objects.name
        and resources.status = 'published'
        and resources.programming_skill is not null
    )
  );
