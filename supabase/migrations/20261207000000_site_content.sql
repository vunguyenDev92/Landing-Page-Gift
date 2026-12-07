-- Littlewish Cards: content is read and written through the Vercel API.
create table if not exists public.site_content (
  id text primary key,
  config jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;
revoke all on public.site_content from anon, authenticated;
grant select, insert, update on public.site_content to service_role;

insert into storage.buckets (id, name, public)
values ('littlewish-images', 'littlewish-images', true)
on conflict (id) do nothing;
