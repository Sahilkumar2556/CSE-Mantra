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
