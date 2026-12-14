begin;

alter table public.profiles
  add column if not exists avatar_url text not null default '';

alter table public.reviews
  add column if not exists translations jsonb not null default '{}'::jsonb,
  add column if not exists reviewer_name text not null default 'Oyuncu',
  add column if not exists reviewer_avatar_url text not null default '',
  add column if not exists admin_reply_author_id uuid references public.profiles(id) on delete set null,
  add column if not exists admin_reply_author_name text not null default '',
  add column if not exists admin_reply_author_avatar_url text not null default '';

update public.reviews r
set reviewer_name=coalesce(nullif(btrim(p.display_name),''),'Oyuncu'),
    reviewer_avatar_url=coalesce(p.avatar_url,'')
from public.profiles p
where p.id=r.user_id;

create or replace function public.update_my_profile(profile_display_name text, profile_avatar_url text)
returns void language plpgsql security definer set search_path = public
as $$
declare
  profile_id uuid := auth.uid();
  clean_name text := btrim(coalesce(profile_display_name,''));
  clean_avatar text := btrim(coalesce(profile_avatar_url,''));
begin
  if profile_id is null then raise exception 'Authentication required'; end if;
  if not public.has_permission('media') and not public.has_permission('reviews') then
    raise exception 'Administrator permission required';
  end if;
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

drop policy if exists "admin upload own profile avatar" on storage.objects;
create policy "admin upload own profile avatar" on storage.objects for insert with check (
  bucket_id='game-assets'
  and (storage.foldername(name))[1]='avatars'
  and (storage.foldername(name))[2]=auth.uid()::text
  and (public.has_permission('media') or public.has_permission('reviews'))
);

notify pgrst, 'reload schema';
commit;
