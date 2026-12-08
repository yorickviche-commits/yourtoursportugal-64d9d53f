import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { streamResponse, GatewayError } from 'npm:@lovable.dev/ai-gateway@0.1.22';
import type {} from '../_shared/ai-gateway/models.d.ts';

// Rewrites a prepared draft following a human instruction. Never saves or sends anything.
const schema = z.object({ instruction: z.string().min(2).max(2000), subject: z.string().max(500).default(''), body: z.string().max(40000).default('') }).strict();
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const auth = req.headers.get('Authorization');
    if (!auth?.startsWith('Bearer ')) return json({ error: 'Sessão necessária' }, 401);
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return json({ error: 'Sessão expirada' }, 401);
    const input = schema.safeParse(await req.json());
    if (!input.success) return json({ error: 'Pedido inválido' }, 400);
    let text = '';
    try {
      const stream = await streamResponse({
        model: 'openai/gpt-6-astra',
        instructions: 'You edit a travel company email draft. Apply only the instruction; keep the same language, facts, HTML structure and signature.',
        input: [{ role: 'user', content: `Instruction: ${input.data.instruction}\n\nSubject: ${input.data.subject}\n\nBody:\n${input.data.body}` }],
        text: { format: { type: 'json_schema', name: 'edited', strict: true, schema: { type: 'object', additionalProperties: false, required: ['subject', 'body'], properties: { subject: { type: 'string' }, body: { type: 'string' } } } } },
      });
      for await (const ev of stream) if (ev.type === 'response.output_text.delta') text += ev.delta;
    } catch (e) {
      if (e instanceof GatewayError) return json({ error: e.httpStatus === 402 ? 'Sem créditos de IA disponíveis' : e.httpStatus === 429 ? 'Demasiados pedidos à IA; tenta daqui a pouco' : 'A IA não respondeu' }, e.httpStatus === 402 || e.httpStatus === 429 ? e.httpStatus : 502);
      throw e;
    }
    const args = JSON.parse(text || '{}');
    return json({ subject: String(args.subject ?? input.data.subject), body: String(args.body ?? input.data.body) });
  } catch (e) { return json({ error: e instanceof Error ? e.message : 'Erro' }, 500); }
});
