# 04 — Roteiro: testes 5, 4, 3 e última aula

Este é o plano para fechar as pendências do módulo antes de retomar as aulas do curso. A ordem não é numérica; é a ordem do que cada teste exige da aplicação e do que já foi provado.

```text
Teste 5  -> confirma histórico da thread
Teste 4  -> guarda a extração contra falso positivo
Teste 3  -> prova memória de preferências entre sessões
Última aula -> sumarização e memória longa no Postgres
```

Regra de execução para todos os passos: um teste por vez, evidência antes de redesenho, rodar isolado por padrão de nome, commitar o marco, conferir no GitHub e registrar no diário.

---

## Passo 1 — Teste 5: manter histórico da conversa ✅ fechado em 21/12/2026

### Por que ele vem primeiro

É o mais próximo de resolvido. Ele já fala a língua atual, sem `store.search` e sem `setTimeout`, e o teste 2 já deu evidência de que a segunda resposta carrega 4 mensagens. Fechar o teste 5 confirma limpa a parte de histórico persistido por thread.

### Estado atual

O teste faz duas trocas na mesma thread: Taylor se apresenta gostando de pop e depois pede algo animado. As afirmações atuais são fracas:

- `response2.messages.length >= 2`;
- existe mensagem humana contendo “animado”.

Isso passaria mesmo se a primeira troca tivesse sumido do histórico.

### O que implementar

Fortalecer as asserções, sem mudar a aplicação:

- exigir `response2.messages.length >= 4`;
- procurar a primeira mensagem humana, com Taylor ou pop;
- procurar a segunda mensagem humana, com “animado”;
- opcionalmente, confirmar que a última mensagem é da IA.

### Critério de verde

```bash
node --experimental-strip-types --env-file=.env --test --test-name-pattern="histórico da conversa" tests/chat.e2e.test.ts
```

Esperado: 1 teste, 1 verde. O verde prova que o checkpointer manteve a conversa inteira na mesma thread, não só a última troca.

### Fechamento do passo

Fechado em 21/12/2026:

- Rodada de base verde provando pouco, depois asserções fortalecidas para pelo menos 4 mensagens, primeira troca com Taylor/pop, segunda troca com “animado” e última mensagem da IA.
- Erro de `any` implícito no parâmetro `content` corrigido com anotação `string`.
- Commit só do teste: `c1f54ee`, conferido no GitHub.
- Registro no diário do Dia 03 e nestes artefatos.

---

## Passo 2 — Teste 4: responder sem extrair preferências ✅ fechado em 21/12/2026

### Por que ele vem em segundo

Ele guarda o contrato de extração pelo lado negativo. Depois de provar que o sistema salva quando deve, nos testes 1 e 2, e que mantém histórico, no teste 5, falta provar que ele não salva quando não deve.

### Estado atual

O teste pergunta “Qual é sua música favorita?” e só afirma que existe resposta. O título promete “sem extrair preferências”, mas nada no teste confere salvamento.

### O que implementar

Adicionar a asserção negativa na língua atual:

- manter a afirmação de que existe resposta;
- ler `preferenceService.getSummary(testThreadId)`;
- afirmar que o resultado é `null`, porque nenhuma linha de preferência deve ter sido criada.

### Risco conhecido

Quem decide `shouldSavePreferences` é o modelo, guiado pelo prompt. O prompt já manda não extrair perguntas sem informação nova e nunca extrair recomendações da IA. Se o teste ficar vermelho porque uma linha foi criada, investigar nesta ordem:

1. consultar o `test-memory.db` para ver o que foi salvo;
2. decidir se o modelo extraiu algo indevido ou se a pergunta induziu extração;
3. só então avaliar ajuste de prompt, sem enfraquecer a asserção para fazer passar.

### Critério de verde

```bash
node --experimental-strip-types --env-file=.env --test --test-name-pattern="sem extrair" tests/chat.e2e.test.ts
```

Esperado: 1 teste, 1 verde, com resposta presente e nenhuma preferência salva.

### Fechamento do passo

Fechado em 21/12/2026:

- Rodada de base verde provando só resposta, depois asserção negativa com `getSummary(testThreadId)` igual a `null`.
- Nenhum ajuste de prompt foi necessário; o modelo não extraiu nada da pergunta simples nesta rodada.
- Commit só do teste: `ba26580`, conferido no GitHub.
- Registro no diário do Dia 03 e nestes artefatos.

---

## Passo 3 — Teste 3: recuperar contexto em nova sessão ✅ fechado em 21/12/2026

### Por que ele vem em terceiro

É o teste mais valioso dos três e o que mais pede redesenho. Ele usa tudo que os anteriores consolidaram: extração, mescla, histórico, isolamento e leitura estruturada. Também é a ponte conceitual para a memória longa da última aula.

### Estado atual

O teste está na língua antiga e mal expresso:

- confere memória com `preferenceService.store.search`, que quebra porque `PreferencesService` não tem `store`;
- nunca abre uma sessão nova;
- usa o mesmo valor para `userId` e `thread_id`, então “nova sessão do mesmo usuário” não pode ser expressa.

### Conceito que o redesenho precisa provar

Nova sessão significa mesmo `userId`, novo `thread_id`. As preferências vivem no SQLite por usuário; o histórico vive no Postgres por thread. Ao abrir uma thread nova, o histórico começa vazio, mas o contexto de preferências deve ser recuperado pelo `userId`.

### O que implementar

Redesenhar o teste em duas sessões:

1. Criar um `userId` de teste único, separado das threads.
2. Primeira sessão: thread A, Marcus se apresenta com 28 anos e gosto por jazz e blues.
3. Segunda sessão: thread B, mesmo `userId`, pedindo uma recomendação ou perguntando o que o assistente lembra dele.
4. Afirmar a recuperação por duas vias:
   - estruturada: `getSummary(userId)` traz nome Marcus, idade 28 e gêneros jazz/blues;
   - conversacional: a resposta da segunda sessão reconhece Marcus ou o gosto por jazz/blues.
5. Remover `setTimeout`, `namespace` e `store.search` desse teste.

A asserção conversacional deve aceitar variação do modelo: reconhecer o nome ou um dos gêneros já prova recuperação de contexto. A prova forte e determinística é a estruturada, campo a campo.

### Critério de verde

```bash
node --experimental-strip-types --env-file=.env --test --test-name-pattern="nova sessão" tests/chat.e2e.test.ts
```

Esperado: 1 teste, 1 verde. O verde prova que a memória de preferências atravessa sessões pelo `userId`, mesmo com histórico de thread novo.

### Fechamento do passo

Fechado em 21/12/2026:

- Rodada de base vermelha em `store.search`, linha 126, confirmando a língua antiga e a ausência de sessão nova.
- Redesenho com mesmo `userId` e threads `sessao-1`/`sessao-2`, prova estruturada via `getSummary(userId)` e reconhecimento conversacional na segunda sessão.
- Idade omitida pelo modelo numa rodada e presente na seguinte; prompt fortalecido com exemplo de idade usando outra pessoa, Lia, 34 anos, sem decorar o dado do teste.
- Commit único `5e13114` com teste e prompt juntos, conferido no GitHub pelo diff inteiro.
- Suíte completa deu 4 verdes, 1 todo e teste 2 vermelho por grafia de gênero com/sem acento; breakpoint provou variação de grafia, asserção normalizada e teste 2 verde isolado, commit `8b7da4e`.
- Registro no diário do Dia 03 e nestes artefatos. Falta a suíte completa final esperando 5 verdes e 1 todo.

---

## Passo 4 — Última aula: sumarização e memória longa no Postgres

### Pré-condição

Realizar a aula **“Resumindo histórico de mensagens e persistência de longa duração usando Postgres”**. Até lá, o `it.todo` permanece como marcador honesto da etapa.

### Estado atual da aplicação

- `summarizationNode` é stub.
- `needsSummarization` é sempre `false` no `chatNode`.
- `PostgresStore` é injetado na compilação, mas nenhum nó chama `store.put` ou `store.search`.
- Existem andaimes: schema e prompts de sumarização em `src/prompts/v1/summarization.ts` e `storeSummary` no `PreferencesService`.

### O que implementar depois da aula

Dirigido pelo conteúdo da aula, sem antecipar desenho agora:

1. Transformar o `it.todo` em teste real, expressando o comportamento que a aula ensinar.
2. Implementar o caminho de sumarização no grafo: quando resumir, o que resumir e onde guardar.
3. Implementar a persistência de longa duração no Postgres e sua recuperação.
4. Revisar os testes anteriores para garantir que nenhum deles volte a cobrar a etapa final antes da hora.
5. Rodar a suíte inteira e registrar o estado final do módulo no diário.

### Critério de fechamento do módulo

- Suíte completa verde, com o antigo `todo` convertido em teste real.
- Diário registrando o que a aula mudou no desenho de memória.
- Artefatos atualizados: estado atual, arquitetura, mapa de testes e dívidas restantes.

---

## Depois do roteiro

Com os testes 5, 4 e 3 fechados, as pendências do estado intermediário acabam e o caminho fica livre para retomar as aulas do curso e avançar para a última aula do módulo sem carregar teste quebrado de etapa anterior.
