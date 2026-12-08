create or replace function public.propagate_yt_id_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.yt_id is not null and new.yt_id is not null and old.yt_id <> new.yt_id then
    new.client_name := replace(coalesce(new.client_name,''), old.yt_id, new.yt_id);
    update public.proposals set title = replace(title, old.yt_id, new.yt_id)
      where lead_id = new.id and title like '%' || old.yt_id || '%';
  end if;
  return new;
end $$;
revoke execute on function public.propagate_yt_id_change() from public, anon;
drop trigger if exists trg_propagate_yt_id_change on public.leads;
create trigger trg_propagate_yt_id_change before update of yt_id on public.leads
for each row execute function public.propagate_yt_id_change();