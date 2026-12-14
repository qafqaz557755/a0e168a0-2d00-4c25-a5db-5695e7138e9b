begin;

alter table public.download_links
  add column if not exists source_authorized boolean not null default false;

drop policy if exists "public active download links read" on public.download_links;
create policy "public active download links read" on public.download_links
for select using (
  (status='active' and source_authorized and exists(
    select 1 from public.games g where g.id=game_id and g.status='published'
  ))
  or public.has_permission('downloads')
);

create table if not exists public.user_favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, game_id)
);
create index if not exists user_favorites_game_id_idx on public.user_favorites(game_id);
alter table public.user_favorites enable row level security;
revoke all on table public.user_favorites from anon, public;
drop policy if exists "users manage own game favorites" on public.user_favorites;
create policy "users manage own game favorites" on public.user_favorites
for all using (user_id=auth.uid()) with check (
  user_id=auth.uid() and exists(
    select 1 from public.games g where g.id=game_id and g.status='published'
  )
);
grant select, insert, delete on public.user_favorites to authenticated;

create or replace function public.update_my_profile(profile_display_name text, profile_avatar_url text)
returns void language plpgsql security definer set search_path = public
as $$
declare
  profile_id uuid := auth.uid();
  clean_name text := btrim(coalesce(profile_display_name,''));
  clean_avatar text := btrim(coalesce(profile_avatar_url,''));
begin
  if profile_id is null then raise exception 'Authentication required'; end if;
  if clean_name='' or char_length(clean_name)>60 then raise exception 'Display name must be between 1 and 60 characters'; end if;
  if char_length(clean_avatar)>2048 or (clean_avatar<>'' and clean_avatar !~* '^https?://') then
    raise exception 'Profile photo URL must use HTTP or HTTPS';
  end if;
  update public.profiles set display_name=clean_name,avatar_url=clean_avatar where id=profile_id;
  if not found then raise exception 'Profile not found'; end if;
  update public.reviews
    set reviewer_name=clean_name,reviewer_avatar_url=clean_avatar
    where user_id=profile_id;
  update public.reviews
    set admin_reply_author_name=clean_name,admin_reply_author_avatar_url=clean_avatar
    where admin_reply_author_id=profile_id;
end;
$$;
revoke all on function public.update_my_profile(text,text) from public;
grant execute on function public.update_my_profile(text,text) to authenticated;

drop policy if exists "admin upload own profile avatar" on storage.objects;
create policy "admin upload own profile avatar" on storage.objects for insert with check (
  bucket_id='game-assets'
  and (storage.foldername(name))[1]='avatars'
  and (storage.foldername(name))[2]=auth.uid()::text
);

notify pgrst, 'reload schema';
commit;
