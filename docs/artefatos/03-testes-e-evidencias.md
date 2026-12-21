# 03 — Testes e evidências

## Princípio de leitura dos testes

Cada exigência de teste tem uma classe:

1. **Adaptar o teste ao contrato atual**, quando a aplicação já entrega a capacidade e o teste confere na língua errada.
2. **Fortalecer a prova**, quando o teste passa, mas afirma menos do que o título promete.
3. **Redesenhar a exigência**, quando o título pede algo que o próprio teste não expressa.
4. **Marcar como pendente explícito**, quando a exigência pertence a uma aula futura ainda não realizada.

## Mapa atual da suíte

| Teste | Estado | O que prova hoje | Próxima ação |
| --- | --- | --- | --- |
| 1. Extrair e salvar preferências | ✅ Verde | Conversa reconhece o usuário, extração estruturada captura nome e gêneros, salvamento grava no SQLite isolado e `getSummary` confirma campo a campo. | Nenhuma. Marco fechado. |
| 2. Mesclar preferências em múltiplas trocas | ✅ Verde | Histórico mantém duas trocas e a mescla preserva nome/gêneros da primeira enquanto acrescenta bandas da segunda. | Nenhuma. Marco fechado. |
| `it.todo` de sumarização e memória longa no Postgres | ⬜ Pendente explícito | Registra a última aula no mapa da suíte sem fingir implementação. | Virar teste dirigido depois da aula. |
| 3. Recuperar contexto em nova sessão | ❌ Quebrando e mal expresso | Hoje só tenta ler via `store.search`, sem abrir sessão nova e sem separar `userId` de `thread_id`. | Redesenhar conforme o roteiro. |
| 4. Responder sem extrair preferências | ✅ Verde fortalecido | Responde à pergunta simples e `getSummary` devolve `null`: nenhuma preferência foi criada. | Nenhuma. Marco fechado em 21/12/2026, commit `ba26580`. |
| 5. Manter histórico da conversa | ✅ Verde fortalecido | Pelo menos 4 mensagens, primeira troca com Taylor/pop, segunda troca com “animado” e última mensagem da IA, tudo na mesma thread. | Nenhuma. Marco fechado em 21/12/2026, commit `c1f54ee`. |

## Evidências já colhidas

### Teste 1

- Log quebrava na linha 57 em `memoryService.store.search`, depois de passar nas afirmações da conversa.
- Debug mostrou `memoryService = PreferencesService` e `memoryService.store === undefined`.
- Consulta somente leitura ao SQLite mostrou Alex com gêneros `["rock","metal"]` salvos.
- A mesma consulta revelou poluição do `preference.db` real, porque o `before` não passava `testDbPath` para `buildGraph()`.
- Correção: isolamento com `buildGraph(testDbPath)`, nome honesto `preferenceService`, `close()` no `after` e asserções via `getSummary`.
- Resultado: 1 teste, 1 verde, no banco isolado. Commit `fc77491`.

### Teste 2

- Log quebrava na linha 91 em `preferenceService.store.search`, depois das duas trocas completarem.
- Debug mostrou `response2` com 4 mensagens.
- Consulta somente leitura ao `test-memory.db` mostrou Sarah, gêneros `["indie","eletrônica","electronic"]` e bandas `["Tame Impala","Daft Punk"]` numa única linha mesclada.
- O título misturava mescla, já entregue, com sumarização, da última aula ainda não realizada.
- Correção: título só de mescla, asserções via `getSummary` e `it.todo` explícito para sumarização.
- Resultado: 1 teste, 1 verde. Commits `9805b12` e `48452e9`.

### Teste 5

- Rodado como estava em 21/12/2026: 1 teste, 1 verde, mas provando pouco, apenas `>= 2` mensagens e a palavra “animado”.
- Se a primeira troca tivesse sumido do histórico, o teste passaria do mesmo jeito: caso da classe fortalecer a prova.
- Correção sem tocar na aplicação: pelo menos 4 mensagens, presença da primeira troca com Taylor/pop, presença da segunda troca com “animado” e última mensagem da IA.
- No caminho, erro de TypeScript strict por `content` com `any` implícito, corrigido anotando o parâmetro como `string`.
- Resultado: 1 teste, 1 verde fortalecido. Commit `c1f54ee`, conferido no GitHub com as asserções no arquivo.

### Teste 4

- Rodado como estava em 21/12/2026: 1 teste, 1 verde, provando só que existe resposta para “Qual é sua música favorita?”.
- O título prometia “sem extrair preferências”, mas nada conferia salvamento: de novo a classe fortalecer a prova.
- Correção: asserção negativa com `preferenceService.getSummary(testThreadId)` igual a `null`, nenhuma linha de preferência criada no SQLite isolado.
- O risco conhecido era falso positivo de extração do modelo; não aconteceu nesta rodada.
- Resultado: 1 teste, 1 verde fortalecido. Commit `ba26580`, conferido no GitHub com a asserção no arquivo.

## Fragilidade conhecida dos testes e2e

Os testes chamam o modelo real via OpenRouter. Portanto, parte das afirmações depende do comportamento do modelo:

- A grafia extraída pode variar, como “eletrônica” e “electronic”. As asserções devem afirmar o contrato estruturado sem exigir uma única grafia quando ela pode variar.
- A decisão `shouldSavePreferences` é do modelo guiado pelo prompt. O teste 4 pode ficar vermelho por falso positivo de extração; se isso acontecer, o vermelho é informação sobre o prompt, não defeito do teste.
- Resposta conversacional não deve ser afirmada palavra por palavra. O que se afirma é presença de contexto, campos estruturados e comportamento de memória.
