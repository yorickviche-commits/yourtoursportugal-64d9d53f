CREATE OR REPLACE FUNCTION public.propagate_yt_id_change()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
begin
  if old.yt_id is not null and new.yt_id is not null and old.yt_id <> new.yt_id then
    if position(new.yt_id in coalesce(new.client_name,'')) = 0 then
      new.client_name := replace(coalesce(new.client_name,''), old.yt_id, new.yt_id);
    end if;
    update public.proposals set title = replace(title, old.yt_id, new.yt_id)
      where lead_id = new.id and title like '%' || old.yt_id || '%'
        and position(new.yt_id in title) = 0;
  end if;
  return new;
end $function$;