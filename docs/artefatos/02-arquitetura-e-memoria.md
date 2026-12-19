# 02 — Arquitetura e memória

## Visão do fluxo

```text
Usuário
  -> graph.invoke(messages, { configurable: { thread_id }, context: { userId } })
  -> START
  -> chat
       -> carrega contexto salvo do usuário no SQLite, se existir
       -> chama o modelo via OpenRouter com schema Zod de resposta
       -> devolve mensagem da IA
       -> se shouldSavePreferences, devolve extractedPreferences
  -> savePreferences, quando há preferências extraídas
       -> mergePreferences(userId, extractedPreferences) no SQLite
  -> summarize, ainda não alcançado no fluxo normal
  -> END
```

## Peças principais

| Peça | Responsabilidade |
| --- | --- |
| `src/graph/factory.ts` | Monta o runtime: serviço OpenRouter, memória Postgres, serviço de preferências SQLite e grafo compilado. Exporta `buildGraph()` para o CLI/testes e `graph` para o LangGraph Studio. |
| `src/graph/graph.ts` | Define o estado da conversa e compila o grafo com checkpointer e store do Postgres. |
| `src/graph/nodes/chatNode.ts` | Conversa, carrega contexto do usuário, chama o modelo com saída estruturada e sinaliza preferências extraídas. |
| `src/graph/nodes/savePreferencesNode.ts` | Salva preferências extraídas no SQLite por mescla. |
| `src/graph/nodes/summarizationNode.ts` | Stub da sumarização. Ainda não implementa resumo. |
| `src/graph/nodes/edgeConditions.ts` | Decide se o fluxo vai para salvar preferências, sumarizar ou terminar. |
| `src/prompts/v1/chatResponse.ts` | Schema Zod da resposta, schema de preferências e prompt de extração. |
| `src/prompts/v1/summarization.ts` | Schema e prompts de sumarização, andaime para a última aula. |
| `src/services/preferencesService.ts` | Preferências estruturadas em SQLite via Knex e `better-sqlite3`. |
| `src/services/memoryService.ts` | Cria `PostgresSaver` e `PostgresStore` e roda `setup()` nos dois. |
| `src/services/openrouterService.ts` | Cliente do modelo via OpenRouter com geração estruturada. |
| `src/index.ts` | Chat de terminal com `--user`, thread derivada do usuário e loop de leitura. |
| `langgraph.json` | Registra o grafo `song_highlights` apontando para `src/graph/factory.ts:graph`. |

## As três memórias que não devem ser confundidas

### 1. Histórico da thread no Postgres

O checkpointer do Postgres guarda o estado da conversa por `thread_id`. É ele que permite a segunda chamada na mesma thread enxergar as mensagens anteriores. O teste 5 prova essa capacidade.

### 2. Preferências estruturadas no SQLite

O `PreferencesService` guarda uma linha por `user_id` na tabela `user_preferences`, com nome, idade, gêneros, bandas, preferências-chave e contexto importante. A escrita é por mescla: informação nova entra sem apagar a anterior. A leitura de volta é `getSummary(userId)`; sem linha, devolve `null`. Os testes 1 e 2 provam extração, salvamento e mescla. O teste 3 vai provar recuperação entre sessões usando essa mesma fonte.

### 3. Store de longa duração no Postgres

O `PostgresStore` é injetado na compilação do grafo, mas nenhum nó chama `store.put` ou `store.search` hoje. Ele pertence à última aula, junto com a sumarização. Os testes antigos cobravam essa memória antes da hora, dentro dos testes das etapas anteriores. Essa foi a raiz do travamento.

## Identidade versus sessão

- `userId` identifica a pessoa e é a chave das preferências no SQLite.
- `thread_id` identifica a conversa e é a chave do histórico no checkpointer.
- Nova sessão significa mesmo `userId`, novo `thread_id`.
- Usar o mesmo valor para os dois impede expressar recuperação de contexto em sessão nova. Separar os dois é o coração do redesenho do teste 3.

## Contrato de extração

O modelo responde no schema `ChatResponseSchema`, com `message`, `preferences` opcional e `shouldSavePreferences`. O prompt manda salvar apenas quando o usuário compartilha informação pessoal nova na mensagem atual, extrair somente o que o usuário declarou e nunca extrair recomendações feitas pela IA. O teste 4 guarda esse contrato pelo lado negativo: pergunta simples não deve criar linha de preferência.
