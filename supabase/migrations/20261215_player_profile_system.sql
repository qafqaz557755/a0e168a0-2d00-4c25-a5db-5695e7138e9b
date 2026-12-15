begin;

alter table public.profiles
  add column if not exists profile_slug text,
  add column if not exists bio text not null default '',
  add column if not exists banner_url text not null default '',
  add column if not exists is_public boolean not null default true,
  add column if not exists website_url text not null default '',
  add column if not exists country text not null default '',
  add column if not exists favorite_genres text[] not null default '{}',
  add column if not exists favorite_platforms text[] not null default '{}';

update public.profiles
set profile_slug=coalesce(nullif(btrim(profile_slug),''),'player-'||substr(id::text,1,8))
where profile_slug is null or btrim(profile_slug)='';

alter table public.profiles alter column profile_slug set not null;
create unique index if not exists profiles_profile_slug_uidx on public.profiles(profile_slug);

create or replace view public.public_profiles as
select id,profile_slug,display_name,avatar_url,banner_url,bio,website_url,country,
  favorite_genres,favorite_platforms,created_at
from public.profiles
where is_public;
grant select on public.public_profiles to anon, authenticated;

drop policy if exists "profile self or admin read" on public.profiles;
create policy "profile public or self read" on public.profiles
for select using (is_public or id=auth.uid() or public.is_admin());

create or replace function public.update_my_profile(
  profile_display_name text,
  profile_avatar_url text,
  profile_banner_url text,
  profile_bio text,
  profile_website_url text,
  profile_country text,
  profile_is_public boolean,
  profile_favorite_genres text[],
  profile_favorite_platforms text[]
)
returns void language plpgsql security definer set search_path = public
as $$
declare
  profile_id uuid := auth.uid();
  clean_name text := btrim(coalesce(profile_display_name,''));
  clean_avatar text := btrim(coalesce(profile_avatar_url,''));
  clean_banner text := btrim(coalesce(profile_banner_url,''));
  clean_bio text := left(btrim(coalesce(profile_bio,'')),500);
  clean_website text := btrim(coalesce(profile_website_url,''));
  clean_country text := left(btrim(coalesce(profile_country,'')),80);
begin
  if profile_id is null then raise exception 'Authentication required'; end if;
  if clean_name='' or char_length(clean_name)>60 then raise exception 'Display name must be between 1 and 60 characters'; end if;
  if char_length(clean_avatar)>2048 or (clean_avatar<>'' and clean_avatar !~* '^https?://') then
    raise exception 'Profile photo URL must use HTTP or HTTPS';
  end if;
  if char_length(clean_banner)>2048 or (clean_banner<>'' and clean_banner !~* '^https?://') then
    raise exception 'Profile banner URL must use HTTP or HTTPS';
  end if;
  if char_length(clean_website)>2048 or (clean_website<>'' and clean_website !~* '^https?://') then
    raise exception 'Website URL must use HTTP or HTTPS';
  end if;
  update public.profiles set
    display_name=clean_name,
    avatar_url=clean_avatar,
    banner_url=clean_banner,
    bio=clean_bio,
    website_url=clean_website,
    country=clean_country,
    is_public=coalesce(profile_is_public,true),
    favorite_genres=coalesce(profile_favorite_genres,'{}'),
    favorite_platforms=coalesce(profile_favorite_platforms,'{}')
  where id=profile_id;
  if not found then raise exception 'Profile not found'; end if;
  update public.reviews
    set reviewer_name=clean_name,reviewer_avatar_url=clean_avatar
    where user_id=profile_id;
  update public.reviews
    set admin_reply_author_name=clean_name,admin_reply_author_avatar_url=clean_avatar
    where admin_reply_author_id=profile_id;
end;
$$;
revoke all on function public.update_my_profile(text,text,text,text,text,text,boolean,text[],text[]) from public;
grant execute on function public.update_my_profile(text,text,text,text,text,text,boolean,text[],text[]) to authenticated;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id,email,display_name,profile_slug)
  values(
    new.id,
    coalesce(new.email,''),
    coalesce(new.raw_user_meta_data->>'display_name',''),
    'player-'||substr(new.id::text,1,8)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop policy if exists "user upload own profile banner" on storage.objects;
create policy "user upload own profile banner" on storage.objects for insert with check (
  bucket_id='game-assets'
  and (storage.foldername(name))[1]='banners'
  and (storage.foldername(name))[2]=auth.uid()::text
);

notify pgrst,'reload schema';
commit;
