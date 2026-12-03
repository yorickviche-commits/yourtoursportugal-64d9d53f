INSERT INTO public.system_settings (category, key, value, description) VALUES
 ('operations','accommodation_markup_target','15'::jsonb,'Alvo de markup sobre o net para Alojamento (apenas alerta)'),
 ('operations','itinerary_markup_target','30'::jsonb,'Alvo de markup sobre o net para Itinerário & Experiências (apenas alerta)')
ON CONFLICT (category, key) DO NOTHING;
UPDATE public.system_settings SET description = 'DEPRECATED: replaced by accommodation_markup_target and itinerary_markup_target'
WHERE category='operations' AND key='minimum_margin_threshold';