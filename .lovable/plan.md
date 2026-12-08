# Corrigir referências YT duplicadas / fora de sequência

## O que já confirmei
- Lead Mark J Montano: `yt_id = YT5240`, origem `website`, criada a 06/12 16:48 sem utilizador humano (criação automática).
- A sequência do TCC está em 5513, ou seja o 5512 foi consumido pela `next_yt_id()` — provavelmente pelo título do plano ou por outro caminho que pediu um número novo.
- Três sítios calculam a ref como "maior número + 1" em vez de usar a sequência: `src/lib/mcp/tools/import-lead-ai.ts` (linha 115), `supabase/functions/mcp/index.ts` e `mcp-agent-core/index.ts` (linha 3791). Esse cálculo usa só os últimos 4 dígitos, por isso ignora as refs mais recentes e pode gerar números antigos como o 5240.

## Passos
1. **Investigar primeiro, sem alterar dados**: rastrear a criação da lead Gondola (registos de agentes/MCP, `agent_activity_log`, `ai_usage_events`, função de email que trata "New Tour Inquiry") para confirmar qual caminho escreveu YT5240 e qual consumiu YT5512 da sequência.
2. **Criação de leads**: nos três ficheiros acima e no caminho Gondola encontrado, atribuir a ref só com `rpc('next_yt_id')`; ignorar qualquer YT vindo do payload ou da IA.
3. **Plano de viagem e proposta**: o título "YTxxxx | …", o nome do cliente e o slug passam a ler sempre o `leads.yt_id` atual, sem gerar nem pedir número novo. Quando o `yt_id` muda, título e slug são regenerados (o link antigo continua a abrir para não partir emails já enviados).
4. **Relatório só de leitura**: listar todas as leads cujo `yt_id` difere do YT no título do plano, no nome do cliente ou no slug da proposta, e explicar a origem do 5240 e do 5512.
5. Testes: criação via MCP usa a sequência; título/slug seguem o `yt_id` atual.

## Fora deste lote
- Corrigir os dados existentes (incluindo a Mark J Montano) só depois de tu confirmares, com base na lista do passo 4.
- Republicar as funções MCP é necessário para os agentes usarem a correção; a app não é publicada.
