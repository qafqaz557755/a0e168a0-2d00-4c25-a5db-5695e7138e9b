begin;

alter table public.games add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.categories add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.platforms add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.game_images add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.game_videos add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.download_links add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.reviews add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.banners add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.news add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.homepage_sections add column if not exists translations jsonb not null default '{}'::jsonb;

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
    is_featured,is_trending,is_popular,is_new_release
  ) values (
    original.title||' (Copy)',original.translations,original.slug||'-copy-'||substr(gen_random_uuid()::text,1,8),
    original.short_description,original.description,original.cover_url,original.background_url,original.release_date,
    original.developer,original.publisher,original.game_version,original.file_size,original.languages,
    original.age_rating,original.price,original.system_requirements,original.official_url,'draft',
    false,false,false,false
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
      is_featured,is_trending,is_popular,is_new_release
    ) values (
      input_row.title,coalesce(input_row.translations,'{}'::jsonb),input_row.slug,
      coalesce(input_row.short_description,''),coalesce(input_row.description,''),
      coalesce(input_row.cover_url,''),coalesce(input_row.background_url,''),input_row.release_date,
      coalesce(input_row.developer,''),coalesce(input_row.publisher,''),coalesce(input_row.game_version,''),
      coalesce(input_row.file_size,''),coalesce(input_row.languages,'{}'),coalesce(input_row.age_rating,''),
      coalesce(input_row.price,0),coalesce(input_row.system_requirements,'{}'::jsonb),coalesce(input_row.official_url,''),
      coalesce(input_row.status,'draft'),coalesce(input_row.is_featured,false),coalesce(input_row.is_trending,false),
      coalesce(input_row.is_popular,false),coalesce(input_row.is_new_release,false)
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
      is_popular=coalesce(input_row.is_popular,false),is_new_release=coalesce(input_row.is_new_release,false)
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

notify pgrst, 'reload schema';
commit;
