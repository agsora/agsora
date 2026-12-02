-- Content calendar: automatic Instagram publishing. Only adds columns, so the previous
-- release keeps working after this runs.
alter table public.content_items
  add column if not exists auto_publish boolean not null default false,
  add column if not exists publish_time time not null default '11:00',
  add column if not exists media_path text check (char_length(media_path) <= 200),
  add column if not exists ig_media_id text check (char_length(ig_media_id) <= 64),
  add column if not exists ig_permalink text check (char_length(ig_permalink) <= 500),
  add column if not exists publish_state text check (publish_state in ('publishing', 'published', 'failed')),
  add column if not exists publish_error text check (char_length(publish_error) <= 500),
  add column if not exists published_at timestamptz;
