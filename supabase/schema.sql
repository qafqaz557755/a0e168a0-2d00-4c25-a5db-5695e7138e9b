create extension if not exists pgcrypto;

create table if not exists public.admin_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin','editor','moderator')),
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default '',
  avatar_url text not null default '',
  profile_slug text not null default '',
  bio text not null default '',
  banner_url text not null default '',
  is_public boolean not null default true,
  website_url text not null default '',
  country text not null default '',
  favorite_genres text[] not null default '{}',
  favorite_platforms text[] not null default '{}',
  is_suspended boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  translations jsonb not null default '{}'::jsonb,
  slug text not null unique,
  description text not null default '',
  icon_url text not null default '',
  image_url text not null default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.platforms (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  translations jsonb not null default '{}'::jsonb,
  logo_url text not null default '',
  description text not null default '',
  banner_url text not null default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  translations jsonb not null default '{}'::jsonb,
  slug text not null unique,
  short_description text not null default '',
  description text not null default '',
  cover_url text not null default '' check (cover_url = '' or cover_url ~* '^https?://'),
  background_url text not null default '' check (background_url = '' or background_url ~* '^https?://'),
  release_date date,
  developer text not null default '',
  publisher text not null default '',
  game_version text not null default '',
  file_size text not null default '',
  languages text ARRAY not null default '{}',
  age_rating text not null default '',
  price numeric(10,2) not null default 0 check (price >= 0),
  system_requirements jsonb not null default '{}'::jsonb,
  official_url text not null default '',
  status text not null default 'draft' check (status in ('draft','published','unpublished')),
  is_featured boolean not null default false,
  is_trending boolean not null default false,
  is_popular boolean not null default false,
  is_new_release boolean not null default false,
  rating numeric(3,2) not null default 0 check (rating between 0 and 5),
  features jsonb not null default '[]'::jsonb,
  is_upcoming boolean not null default false,
  download_count bigint not null default 0 check (download_count >= 0),
  meta_title text not null default '',
  meta_description text not null default '',
  view_count bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or cover_url <> '')
);

create table if not exists public.game_categories (
  game_id uuid not null references public.games(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (game_id, category_id)
);

create table if not exists public.game_platforms (
  game_id uuid not null references public.games(id) on delete cascade,
  platform_id uuid not null references public.platforms(id) on delete cascade,
  primary key (game_id, platform_id)
);

create table if not exists public.game_images (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  image_url text not null check (image_url ~* '^https?://'),
  alt_text text not null default '',
  translations jsonb not null default '{}'::jsonb,
  is_cover boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);
create unique index if not exists one_cover_image_per_game_idx
  on public.game_images(game_id) where is_cover;

create table if not exists public.game_videos (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  youtube_url text not null check (youtube_url ~* '^https?://(www\.)?(youtube\.com|youtu\.be)/'),
  title text not null default '',
  translations jsonb not null default '{}'::jsonb,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.download_links (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  title text not null,
  translations jsonb not null default '{}'::jsonb,
  platform_id uuid references public.platforms(id) on delete set null,
  source_name text not null default '',
  destination_url text not null check (destination_url ~* '^https?://'),
  file_size text not null default '',
  version text not null default '',
  language text not null default '',
  status text not null default 'active' check (status in ('active','inactive')),
  source_authorized boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.user_favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, game_id)
);
create index if not exists user_favorites_game_id_idx on public.user_favorites(game_id);

create table if not exists public.user_game_history (
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  last_viewed_at timestamptz not null default now(),
  primary key (user_id, game_id)
);
create index if not exists user_game_history_user_viewed_idx
  on public.user_game_history(user_id,last_viewed_at desc);
create unique index if not exists profiles_profile_slug_uidx on public.profiles(profile_slug);

create or replace view public.public_profiles as
select id,profile_slug,display_name,avatar_url,banner_url,bio,website_url,country,
  favorite_genres,favorite_platforms,created_at
from public.profiles
where is_public;
grant select on public.public_profiles to anon, authenticated;
revoke all on table public.user_favorites from anon, public;
grant select, insert, delete on public.user_favorites to authenticated;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  game_id uuid not null references public.games(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  review_text text not null,
  translations jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending','published','hidden')),
  admin_reply text not null default '',
  reviewer_name text not null default 'Oyuncu',
  reviewer_avatar_url text not null default '',
  admin_reply_author_id uuid references public.profiles(id) on delete set null,
  admin_reply_author_name text not null default '',
  admin_reply_author_avatar_url text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.review_reports (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews(id) on delete cascade,
  reporter_id uuid references public.profiles(id) on delete set null,
  reason text not null,
  status text not null default 'pending' check (status in ('pending','resolved','dismissed')),
  created_at timestamptz not null default now()
);

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  translations jsonb not null default '{}'::jsonb,
  description text not null default '',
  image_url text not null default '' check (image_url = '' or image_url ~* '^https?://'),
  mobile_image_url text not null default '' check (mobile_image_url = '' or mobile_image_url ~* '^https?://'),
  button_text text not null default '',
  destination_url text not null default '' check (destination_url = '' or destination_url ~* '^https?://'),
  display_order integer not null default 0,
  is_active boolean not null default false,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  translations jsonb not null default '{}'::jsonb,
  slug text not null unique,
  summary text not null default '',
  content text not null default '',
  cover_url text not null default '',
  status text not null default 'draft' check (status in ('draft','published','unpublished')),
  is_featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.homepage_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  title text not null,
  translations jsonb not null default '{}'::jsonb,
  game_ids uuid ARRAY not null default '{}',
  is_active boolean not null default true,
  display_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.website_settings (
  setting_key text primary key,
  setting_value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_activity (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.site_views (
  id bigint generated always as identity primary key,
  path text not null,
  created_at timestamptz not null default now()
);
create unique index if not exists review_report_one_per_user_idx
  on public.review_reports(review_id,reporter_id) where reporter_id is not null;

create index if not exists games_status_idx on public.games(status);
create index if not exists games_title_idx on public.games using gin (to_tsvector('simple', title));
create index if not exists reviews_status_idx on public.reviews(status);
create index if not exists banners_active_order_idx on public.banners(is_active, display_order);
create index if not exists activity_created_idx on public.admin_activity(created_at desc);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.admin_roles where user_id = auth.uid() and role='admin') $$;

create or replace function public.has_permission(area text)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists(
    select 1 from public.admin_roles
    where user_id=auth.uid() and (
      role='admin'
      or (role='editor' and area in ('games','catalog','media','downloads','banners','news','homepage'))
      or (role='moderator' and area in ('reviews','reports'))
    )
  )
$$;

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
  if char_length(clean_avatar)>2048 or (clean_avatar<>'' and clean_avatar !~* '^https?://') then raise exception 'Profile photo URL must use HTTP or HTTPS'; end if;
  if char_length(clean_banner)>2048 or (clean_banner<>'' and clean_banner !~* '^https?://') then raise exception 'Profile banner URL must use HTTP or HTTPS'; end if;
  if char_length(clean_website)>2048 or (clean_website<>'' and clean_website !~* '^https?://') then raise exception 'Website URL must use HTTP or HTTPS'; end if;
  update public.profiles set display_name=clean_name,avatar_url=clean_avatar,banner_url=clean_banner,bio=clean_bio,
    website_url=clean_website,country=clean_country,is_public=coalesce(profile_is_public,true),
    favorite_genres=coalesce(profile_favorite_genres,'{}'),favorite_platforms=coalesce(profile_favorite_platforms,'{}')
  where id=profile_id;
  if not found then raise exception 'Profile not found'; end if;
  update public.reviews set reviewer_name=clean_name,reviewer_avatar_url=clean_avatar where user_id=profile_id;
  update public.reviews set admin_reply_author_name=clean_name,admin_reply_author_avatar_url=clean_avatar where admin_reply_author_id=profile_id;
end;
$$;
revoke all on function public.update_my_profile(text,text) from public;
grant execute on function public.update_my_profile(text,text) to authenticated;
revoke all on function public.update_my_profile(text,text,text,text,text,text,boolean,text[],text[]) from public;
grant execute on function public.update_my_profile(text,text,text,text,text,text,boolean,text[],text[]) to authenticated;

create or replace function public.sync_review_author_display()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  reply_changed boolean;
begin
  if tg_op='INSERT' then
    select coalesce(nullif(btrim(display_name),''),'Oyuncu'),coalesce(avatar_url,'')
      into new.reviewer_name,new.reviewer_avatar_url
      from public.profiles where id=new.user_id;
    if not found then
      new.reviewer_name:='Oyuncu';
      new.reviewer_avatar_url:='';
    end if;
  elsif new.user_id is distinct from old.user_id then
    select coalesce(nullif(btrim(display_name),''),'Oyuncu'),coalesce(avatar_url,'')
      into new.reviewer_name,new.reviewer_avatar_url
      from public.profiles where id=new.user_id;
    if not found then
      new.reviewer_name:='Oyuncu';
      new.reviewer_avatar_url:='';
    end if;
  end if;

  if tg_op='INSERT' then
    if not public.has_permission('reviews') then new.admin_reply:=''; end if;
    reply_changed:=true;
  else
    reply_changed:=new.admin_reply is distinct from old.admin_reply;
    if reply_changed and not public.has_permission('reviews') then
      raise exception 'Review reply permission required';
    end if;
  end if;

  if reply_changed then
    if nullif(btrim(new.admin_reply),'') is not null then
      select coalesce(nullif(btrim(display_name),''),'Yönetici'),coalesce(avatar_url,'')
        into new.admin_reply_author_name,new.admin_reply_author_avatar_url
        from public.profiles where id=auth.uid();
      if not found then
        new.admin_reply_author_name:='Yönetici';
        new.admin_reply_author_avatar_url:='';
      end if;
      new.admin_reply_author_id:=auth.uid();
    else
      new.admin_reply_author_id:=null;
      new.admin_reply_author_name:='';
      new.admin_reply_author_avatar_url:='';
    end if;
  end if;

  return new;
end;
$$;
drop trigger if exists sync_review_author_display on public.reviews;
create trigger sync_review_author_display
before insert or update on public.reviews
for each row execute function public.sync_review_author_display();

create or replace function public.record_site_view(viewed_path text)
returns void language plpgsql security definer set search_path = public
as $$
begin
  insert into public.site_views(path) values(left(coalesce(viewed_path,'/'),500));
end;
$$;

create or replace function public.record_game_view(game_uuid uuid)
returns void language plpgsql security definer set search_path = public
as $$
begin
  update public.games set view_count=view_count+1 where id=game_uuid and status='published';
end;
$$;

create or replace function public.record_user_game_view(game_uuid uuid)
returns void language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  insert into public.user_game_history(user_id,game_id,last_viewed_at)
  values(auth.uid(),game_uuid,now())
  on conflict(user_id,game_id) do update set last_viewed_at=excluded.last_viewed_at;
end;
$$;
revoke all on function public.record_user_game_view(uuid) from public;
grant execute on function public.record_user_game_view(uuid) to authenticated;

create or replace function public.increment_game_download(game_uuid uuid)
returns void language plpgsql security definer set search_path = public
as $$
begin
  update public.games set download_count=download_count+1
  where id=game_uuid and status='published';
end;
$$;
revoke all on function public.increment_game_download(uuid) from public;
grant execute on function public.increment_game_download(uuid) to anon, authenticated;

create or replace function public.duplicate_game(source_game uuid)
returns uuid language plpgsql security definer set search_path = public
as $$
declare
  original public.games%rowtype;
  copy_id uuid;
begin
  if not public.has_permission('games') then raise exception 'Game management permission required'; end if;
  select * into original from public.games where id=source_game;
  if not found then raise exception 'Game not found'; end if;
  insert into public.games(
    title,translations,slug,short_description,description,cover_url,background_url,release_date,developer,publisher,
    game_version,file_size,languages,age_rating,price,system_requirements,official_url,status,
    is_featured,is_trending,is_popular,is_new_release,rating,features,is_upcoming,download_count,meta_title,meta_description
  ) values (
    original.title||' (Copy)',original.translations,original.slug||'-copy-'||substr(gen_random_uuid()::text,1,8),
    original.short_description,original.description,original.cover_url,original.background_url,original.release_date,
    original.developer,original.publisher,original.game_version,original.file_size,original.languages,
    original.age_rating,original.price,original.system_requirements,original.official_url,'draft',
    false,false,false,false,original.rating,original.features,false,0,original.meta_title,original.meta_description
  ) returning id into copy_id;
  insert into public.game_categories(game_id,category_id) select copy_id,category_id from public.game_categories where game_id=source_game;
  insert into public.game_platforms(game_id,platform_id) select copy_id,platform_id from public.game_platforms where game_id=source_game;
  insert into public.game_images(game_id,image_url,alt_text,translations,is_cover,display_order) select copy_id,image_url,alt_text,translations,is_cover,display_order from public.game_images where game_id=source_game;
  insert into public.game_videos(game_id,youtube_url,title,translations,display_order) select copy_id,youtube_url,title,translations,display_order from public.game_videos where game_id=source_game;
  insert into public.download_links(game_id,title,translations,platform_id,source_name,destination_url,file_size,version,language,status,display_order)
    select copy_id,title,translations,platform_id,source_name,destination_url,file_size,version,language,status,display_order from public.download_links where game_id=source_game;
  return copy_id;
end;
$$;

create or replace function public.set_game_relations(game_uuid uuid, category_ids uuid ARRAY, platform_ids uuid ARRAY)
returns void language plpgsql security definer set search_path = public
as $$
begin
  if not public.has_permission('games') or not public.has_permission('catalog') then
    raise exception 'Game catalogue permission required';
  end if;
  if not exists(select 1 from public.games where id=game_uuid) then raise exception 'Game not found'; end if;
  delete from public.game_categories where game_id=game_uuid;
  delete from public.game_platforms where game_id=game_uuid;
  insert into public.game_categories(game_id,category_id)
    select game_uuid,selected_id from unnest(coalesce(category_ids,CAST('{}' AS uuid ARRAY))) as selected_id
    on conflict do nothing;
  insert into public.game_platforms(game_id,platform_id)
    select game_uuid,selected_id from unnest(coalesce(platform_ids,CAST('{}' AS uuid ARRAY))) as selected_id
    on conflict do nothing;
end;
$$;

create or replace function public.save_game(game_uuid uuid, game_data jsonb, category_ids uuid ARRAY, platform_ids uuid ARRAY)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare
  input_row public.games%rowtype;
  saved_row public.games%rowtype;
  cover_image_id uuid;
begin
  if not public.has_permission('games') or not public.has_permission('catalog') then
    raise exception 'Game catalogue permission required';
  end if;
  select * into input_row from jsonb_populate_record(null::public.games,game_data);
  if game_uuid is null then
    insert into public.games(
    title,translations,slug,short_description,description,cover_url,background_url,release_date,developer,publisher,
      game_version,file_size,languages,age_rating,price,system_requirements,official_url,status,
      is_featured,is_trending,is_popular,is_new_release,rating,features,is_upcoming,download_count,meta_title,meta_description
    ) values (
    input_row.title,coalesce(input_row.translations,'{}'::jsonb),input_row.slug,coalesce(input_row.short_description,''),coalesce(input_row.description,''),
      coalesce(input_row.cover_url,''),coalesce(input_row.background_url,''),input_row.release_date,
      coalesce(input_row.developer,''),coalesce(input_row.publisher,''),coalesce(input_row.game_version,''),
      coalesce(input_row.file_size,''),coalesce(input_row.languages,'{}'),coalesce(input_row.age_rating,''),
      coalesce(input_row.price,0),coalesce(input_row.system_requirements,'{}'::jsonb),coalesce(input_row.official_url,''),
      coalesce(input_row.status,'draft'),coalesce(input_row.is_featured,false),coalesce(input_row.is_trending,false),
      coalesce(input_row.is_popular,false),coalesce(input_row.is_new_release,false),coalesce(input_row.rating,0),
      coalesce(input_row.features,'[]'::jsonb),coalesce(input_row.is_upcoming,false),coalesce(input_row.download_count,0),
      coalesce(input_row.meta_title,''),coalesce(input_row.meta_description,'')
    ) returning * into saved_row;
  else
    update public.games set
     title=input_row.title,translations=coalesce(input_row.translations,'{}'::jsonb),slug=input_row.slug,short_description=coalesce(input_row.short_description,''),
      description=coalesce(input_row.description,''),cover_url=coalesce(input_row.cover_url,''),
      background_url=coalesce(input_row.background_url,''),release_date=input_row.release_date,
      developer=coalesce(input_row.developer,''),publisher=coalesce(input_row.publisher,''),
      game_version=coalesce(input_row.game_version,''),file_size=coalesce(input_row.file_size,''),
      languages=coalesce(input_row.languages,'{}'),age_rating=coalesce(input_row.age_rating,''),
      price=coalesce(input_row.price,0),system_requirements=coalesce(input_row.system_requirements,'{}'::jsonb),
      official_url=coalesce(input_row.official_url,''),status=coalesce(input_row.status,'draft'),
      is_featured=coalesce(input_row.is_featured,false),is_trending=coalesce(input_row.is_trending,false),
      is_popular=coalesce(input_row.is_popular,false),is_new_release=coalesce(input_row.is_new_release,false),
      rating=coalesce(input_row.rating,0),features=coalesce(input_row.features,'[]'::jsonb),
      is_upcoming=coalesce(input_row.is_upcoming,false),download_count=coalesce(input_row.download_count,0),
      meta_title=coalesce(input_row.meta_title,''),meta_description=coalesce(input_row.meta_description,'')
    where id=game_uuid returning * into saved_row;
    if not found then raise exception 'Game not found'; end if;
  end if;

  perform public.set_game_relations(saved_row.id,category_ids,platform_ids);
  select id into cover_image_id from public.game_images
    where game_id=saved_row.id and is_cover limit 1;
  update public.game_images set is_cover=false where game_id=saved_row.id and is_cover;
  if saved_row.cover_url<>'' then
    if cover_image_id is null then
      insert into public.game_images(game_id,image_url,alt_text,is_cover,display_order)
      values(saved_row.id,saved_row.cover_url,saved_row.title||' cover',true,0);
    else
      update public.game_images set image_url=saved_row.cover_url,alt_text=saved_row.title||' cover',
        is_cover=true,display_order=0 where id=cover_image_id;
    end if;
  end if;
  return to_jsonb(saved_row);
end;
$$;

create or replace function public.set_game_cover(game_uuid uuid, image_uuid uuid)
returns void language plpgsql security definer set search_path = public
as $$
declare selected_image public.game_images%rowtype;
begin
  if not public.has_permission('media') then raise exception 'Media management permission required'; end if;
  select * into selected_image from public.game_images where id=image_uuid and game_id=game_uuid;
  if not found then raise exception 'Game image not found'; end if;
  update public.game_images set is_cover=false where game_id=game_uuid and is_cover;
  update public.game_images set is_cover=true,display_order=0 where id=image_uuid;
  update public.games set cover_url=selected_image.image_url where id=game_uuid;
end;
$$;

create or replace function public.record_admin_login()
returns void language plpgsql security definer set search_path = public
as $$
begin
  if not exists(select 1 from public.admin_roles where user_id=auth.uid()) then raise exception 'Administrator permission required'; end if;
  insert into public.admin_activity(actor_id,action,entity,details)
  values(auth.uid(),'login','admin',jsonb_build_object('label','Administrator sign-in'));
end;
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id,email,display_name,profile_slug)
  values(new.id,coalesce(new.email,''),coalesce(new.raw_user_meta_data->>'display_name',''),'player-'||substr(new.id::text,1,8))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.audit_admin_change()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  current_row jsonb;
  old_row jsonb;
  row_id text;
  row_title text;
begin
  if auth.uid() is null then
    if tg_op='DELETE' then return old; end if;
    return new;
  end if;
  current_row := case when tg_op = 'DELETE' then null else to_jsonb(new) end;
  old_row := case when tg_op = 'INSERT' then null else to_jsonb(old) end;
  row_id := coalesce(current_row->>'id', old_row->>'id', current_row->>'user_id', old_row->>'user_id', current_row->>'setting_key', old_row->>'setting_key');
  row_title := coalesce(current_row->>'title', old_row->>'title', current_row->>'name', old_row->>'name', row_id);
  insert into public.admin_activity(actor_id,action,entity,entity_id,details)
  values(auth.uid(), lower(tg_op), tg_table_name, row_id,
    jsonb_build_object('label',row_title,'changed_fields',
      case when tg_op='UPDATE' then (select coalesce(jsonb_agg(key),'[]'::jsonb) from jsonb_object_keys(current_row) as keys(key) where current_row->key is distinct from old_row->key) else '[]'::jsonb end));
  return coalesce(new,old);
end;
$$;

create or replace function public.protect_last_admin()
returns trigger language plpgsql security definer set search_path = public
as $$
declare admin_count integer;
begin
  if old.role='admin' and (tg_op='DELETE' or new.role<>'admin') then
    perform pg_advisory_xact_lock(932811,1);
    select count(*) into admin_count from public.admin_roles where role='admin';
    if admin_count<=1 then raise exception 'The last administrator account cannot be removed or demoted'; end if;
  end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;
drop trigger if exists protect_last_admin_role on public.admin_roles;
create trigger protect_last_admin_role before delete or update of role on public.admin_roles
for each row execute function public.protect_last_admin();

do $$
declare t text;
begin
  foreach t in array array['games','categories','platforms','game_categories','game_platforms','game_images','game_videos','download_links','reviews','review_reports','banners','news','homepage_sections','website_settings','profiles','admin_roles']
  loop
    execute format('drop trigger if exists audit_change on public.%I',t);
    execute format('create trigger audit_change after insert or update or delete on public.%I for each row execute function public.audit_admin_change()',t);
  end loop;
end $$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end $$;
drop trigger if exists games_touch_updated on public.games;
create trigger games_touch_updated before update on public.games for each row execute function public.touch_updated_at();
drop trigger if exists homepage_sections_touch_updated on public.homepage_sections;
create trigger homepage_sections_touch_updated before update on public.homepage_sections for each row execute function public.touch_updated_at();
drop trigger if exists website_settings_touch_updated on public.website_settings;
create trigger website_settings_touch_updated before update on public.website_settings for each row execute function public.touch_updated_at();

insert into public.categories(name,slug,display_order) values
('Action','action',1),('Adventure','adventure',2),('Racing','racing',3),('Sports','sports',4),('Horror','horror',5),
('Fighting','fighting',6),('Simulation','simulation',7),('Strategy','strategy',8),('RPG','rpg',9),('Open World','open-world',10),
('Survival','survival',11),('Multiplayer','multiplayer',12),('Shooting','shooting',13),('Puzzle','puzzle',14),('Arcade','arcade',15)
on conflict (slug) do nothing;

insert into public.platforms(name,display_order) values
('PC',1),('Android',2),('iOS',3),('PlayStation 1',4),('PlayStation 2',5),('PlayStation 3',6),
('PlayStation 4',7),('PlayStation 5',8),('Xbox',9)
on conflict (name) do nothing;

insert into public.homepage_sections(section_key,title,display_order) values
('featured','Featured Games',1),('trending','Trending Now',2),('popular','Popular Games',3),('recent','Recently Added',4)
on conflict (section_key) do nothing;

insert into public.website_settings(setting_key,setting_value) values
('site.name','"GAMEEXORA"'::jsonb),
('site.logo_url','""'::jsonb),
('site.favicon_url','""'::jsonb),
('site.description','"A curated home for games and the worlds behind them."'::jsonb),
('seo.title','"GAMEEXORA — Games, selected worlds"'::jsonb),
('seo.description','"Discover games, news and curated collections at GAMEEXORA."'::jsonb),
('contact.email','""'::jsonb),
('contact.phone','""'::jsonb),
('social.links','[]'::jsonb),
('footer.content','""'::jsonb),
('footer.copyright','""'::jsonb),
('site.language','"en"'::jsonb),
('site.maintenance','{"enabled":false,"message":"We will be back shortly."}'::jsonb),
('platform.premium','true'::jsonb)
on conflict (setting_key) do nothing;

alter table public.admin_roles enable row level security;
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.platforms enable row level security;
alter table public.games enable row level security;
alter table public.game_categories enable row level security;
alter table public.game_platforms enable row level security;
alter table public.game_images enable row level security;
alter table public.game_videos enable row level security;
alter table public.download_links enable row level security;
alter table public.reviews enable row level security;
alter table public.review_reports enable row level security;
alter table public.banners enable row level security;
alter table public.news enable row level security;
alter table public.homepage_sections enable row level security;
alter table public.website_settings enable row level security;
alter table public.admin_activity enable row level security;
alter table public.site_views enable row level security;
alter table public.user_favorites enable row level security;
alter table public.user_game_history enable row level security;
revoke all on table public.user_game_history from anon, public;
grant select, insert, update, delete on public.user_game_history to authenticated;

create policy "role read self or admin" on public.admin_roles for select using (user_id=auth.uid() or public.is_admin());
create policy "admin role write" on public.admin_roles for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "profile self or admin read" on public.profiles;
create policy "profile public or self read" on public.profiles for select using (is_public or id=auth.uid() or public.is_admin());
drop policy if exists "profile self edit" on public.profiles;
create policy "admin profile manage" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

create policy "public active categories read" on public.categories for select using (is_active or public.has_permission('catalog'));
create policy "admin categories write" on public.categories for all using (public.has_permission('catalog')) with check (public.has_permission('catalog'));
create policy "public active platforms read" on public.platforms for select using (is_active or public.has_permission('catalog'));
create policy "admin platforms write" on public.platforms for all using (public.has_permission('catalog')) with check (public.has_permission('catalog'));
create policy "published games read" on public.games for select using (status='published' or public.has_permission('games'));
create policy "admin games write" on public.games for all using (public.has_permission('games')) with check (public.has_permission('games'));
create policy "public game categories read" on public.game_categories for select using (exists(select 1 from public.games g where g.id=game_id and g.status='published') or public.has_permission('catalog'));
create policy "admin game categories write" on public.game_categories for all using (public.has_permission('catalog')) with check (public.has_permission('catalog'));
create policy "public game platforms read" on public.game_platforms for select using (exists(select 1 from public.games g where g.id=game_id and g.status='published') or public.has_permission('catalog'));
create policy "admin game platforms write" on public.game_platforms for all using (public.has_permission('catalog')) with check (public.has_permission('catalog'));
create policy "public game images read" on public.game_images for select using (exists(select 1 from public.games g where g.id=game_id and g.status='published') or public.has_permission('media'));
create policy "admin game images write" on public.game_images for all using (public.has_permission('media')) with check (public.has_permission('media'));
create policy "public game videos read" on public.game_videos for select using (exists(select 1 from public.games g where g.id=game_id and g.status='published') or public.has_permission('media'));
create policy "admin game videos write" on public.game_videos for all using (public.has_permission('media')) with check (public.has_permission('media'));
create policy "public active download links read" on public.download_links for select using ((status='active' and source_authorized and exists(select 1 from public.games g where g.id=game_id and g.status='published')) or public.has_permission('downloads'));
create policy "admin download links write" on public.download_links for all using (public.has_permission('downloads')) with check (public.has_permission('downloads'));
create policy "users manage own game favorites" on public.user_favorites for all using (user_id=auth.uid()) with check (
  user_id=auth.uid() and exists(select 1 from public.games g where g.id=game_id and g.status='published')
);
create policy "users manage own game history" on public.user_game_history for all using (user_id=auth.uid()) with check (
  user_id=auth.uid() and exists(select 1 from public.games g where g.id=game_id and g.status='published')
);
create policy "public published reviews read" on public.reviews for select using (status='published' or user_id=auth.uid() or public.has_permission('reviews'));
create policy "signed user create review" on public.reviews for insert with check (user_id=auth.uid() and status='pending' and exists(select 1 from public.profiles p where p.id=auth.uid() and not p.is_suspended));
create policy "admin reviews write" on public.reviews for all using (public.has_permission('reviews')) with check (public.has_permission('reviews'));
create policy "reporter create review report" on public.review_reports for insert with check (reporter_id=auth.uid() and exists(select 1 from public.profiles p where p.id=auth.uid() and not p.is_suspended));
create policy "reporter or admin review reports read" on public.review_reports for select using (reporter_id=auth.uid() or public.has_permission('reports'));
create policy "admin review reports write" on public.review_reports for all using (public.has_permission('reports')) with check (public.has_permission('reports'));
create policy "active banners public read" on public.banners for select using (is_active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now()) or public.has_permission('banners'));
create policy "admin banners write" on public.banners for all using (public.has_permission('banners')) with check (public.has_permission('banners'));
create policy "published news public read" on public.news for select using (status='published' or public.has_permission('news'));
create policy "admin news write" on public.news for all using (public.has_permission('news')) with check (public.has_permission('news'));
create policy "active sections public read" on public.homepage_sections for select using (is_active or public.has_permission('homepage'));
create policy "admin homepage sections write" on public.homepage_sections for all using (public.has_permission('homepage')) with check (public.has_permission('homepage'));
create policy "public settings read" on public.website_settings for select using (setting_key not like 'private.%' or public.has_permission('settings'));
create policy "admin settings write" on public.website_settings for all using (public.has_permission('settings')) with check (public.has_permission('settings'));
create policy "admin activity read" on public.admin_activity for select using (public.is_admin());
create policy "public record site views" on public.site_views for select using (public.is_admin());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('game-assets','game-assets',true,10485760,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public=true,file_size_limit=10485760,allowed_mime_types=excluded.allowed_mime_types;
create policy "public read game assets" on storage.objects for select using (bucket_id='game-assets');
create policy "admin upload game assets" on storage.objects for insert with check (bucket_id='game-assets' and public.has_permission('media'));
create policy "admin update game assets" on storage.objects for update using (bucket_id='game-assets' and public.has_permission('media')) with check (bucket_id='game-assets' and public.has_permission('media'));
create policy "admin delete game assets" on storage.objects for delete using (bucket_id='game-assets' and public.has_permission('media'));
create policy "admin upload own profile avatar" on storage.objects for insert with check (
  bucket_id='game-assets'
  and (storage.foldername(name))[1]='avatars'
  and (storage.foldername(name))[2]=auth.uid()::text
);
drop policy if exists "user upload own profile banner" on storage.objects;
create policy "user upload own profile banner" on storage.objects for insert with check (
  bucket_id='game-assets'
  and (storage.foldername(name))[1]='banners'
  and (storage.foldername(name))[2]=auth.uid()::text
);

-- After creating the intended admin user through Supabase Auth, grant its role as the database owner:
-- insert into public.admin_roles(user_id,role)
-- select id,'admin' from auth.users where email='admin@example.com';
