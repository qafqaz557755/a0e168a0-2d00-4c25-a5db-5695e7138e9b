begin;

insert into public.website_settings(setting_key,setting_value)
values('platform.premium','true'::jsonb)
on conflict(setting_key) do update set setting_value=excluded.setting_value,updated_at=now();

alter table public.games
  add column if not exists rating numeric(3,2) not null default 0 check (rating between 0 and 5),
  add column if not exists features jsonb not null default '[]'::jsonb,
  add column if not exists is_upcoming boolean not null default false,
  add column if not exists download_count bigint not null default 0 check (download_count >= 0),
  add column if not exists meta_title text not null default '',
  add column if not exists meta_description text not null default '';

create table if not exists public.user_game_history (
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  last_viewed_at timestamptz not null default now(),
  primary key (user_id, game_id)
);
create index if not exists user_game_history_user_viewed_idx
  on public.user_game_history(user_id,last_viewed_at desc);
alter table public.user_game_history enable row level security;
revoke all on table public.user_game_history from anon, public;
grant select, insert, update, delete on public.user_game_history to authenticated;
drop policy if exists "users manage own game history" on public.user_game_history;
create policy "users manage own game history" on public.user_game_history
for all using (user_id=auth.uid()) with check (
  user_id=auth.uid() and exists(
    select 1 from public.games g where g.id=game_id and g.status='published'
  )
);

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
  insert into public.game_images(game_id,image_url,alt_text,translations,is_cover,display_order)
    select copy_id,image_url,alt_text,translations,is_cover,display_order from public.game_images where game_id=source_game;
  insert into public.game_videos(game_id,youtube_url,title,translations,display_order)
    select copy_id,youtube_url,title,translations,display_order from public.game_videos where game_id=source_game;
  insert into public.download_links(game_id,title,translations,platform_id,source_name,destination_url,file_size,version,language,status,display_order)
    select copy_id,title,translations,platform_id,source_name,destination_url,file_size,version,language,status,display_order from public.download_links where game_id=source_game;
  return copy_id;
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
      input_row.title,coalesce(input_row.translations,'{}'::jsonb),input_row.slug,
      coalesce(input_row.short_description,''),coalesce(input_row.description,''),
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
      title=input_row.title,translations=coalesce(input_row.translations,'{}'::jsonb),slug=input_row.slug,
      short_description=coalesce(input_row.short_description,''),description=coalesce(input_row.description,''),
      cover_url=coalesce(input_row.cover_url,''),background_url=coalesce(input_row.background_url,''),
      release_date=input_row.release_date,developer=coalesce(input_row.developer,''),
      publisher=coalesce(input_row.publisher,''),game_version=coalesce(input_row.game_version,''),
      file_size=coalesce(input_row.file_size,''),languages=coalesce(input_row.languages,'{}'),
      age_rating=coalesce(input_row.age_rating,''),price=coalesce(input_row.price,0),
      system_requirements=coalesce(input_row.system_requirements,'{}'::jsonb),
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

notify pgrst,'reload schema';
commit;
