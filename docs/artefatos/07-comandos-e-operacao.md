# 07 — Comandos e operação

Todos os comandos abaixo rodam na pasta local do projeto:

```bash
cd ~/Projetos/EgnIA/recomendador-de-musica
```

## Testes isolados por nome

Rodar um teste por vez economiza tempo e chamadas ao modelo.

```bash
# Teste 1
node --experimental-strip-types --env-file=.env --test --test-name-pattern="extrair e salvar" tests/chat.e2e.test.ts

# Teste 2
node --experimental-strip-types --env-file=.env --test --test-name-pattern="múltiplas trocas" tests/chat.e2e.test.ts

# Teste 5
node --experimental-strip-types --env-file=.env --test --test-name-pattern="histórico da conversa" tests/chat.e2e.test.ts

# Teste 4
node --experimental-strip-types --env-file=.env --test --test-name-pattern="sem extrair" tests/chat.e2e.test.ts

# Teste 3
node --experimental-strip-types --env-file=.env --test --test-name-pattern="nova sessão" tests/chat.e2e.test.ts
```

Suíte inteira, quando o roteiro estiver fechado:

```bash
npm test
```

Observação: rodar pelo JavaScript Debug Terminal do VSCode pode mostrar avisos do inspector. Para execução comum, usar terminal normal.

## Debug com evidência

1. Colocar breakpoint na linha do erro.
2. Rodar o teste em debug.
3. Inspecionar Local e Closure para ver o objeto real por trás de cada variável.
4. Com o debug pausado, consultar o banco de teste em terminal separado:

```bash
sqlite3 -readonly test-memory.db "SELECT user_id, name, age, favorite_genres, favorite_bands FROM user_preferences;"
```

A consulta precisa ser com o debug pausado, porque o `after` da suíte apaga o `test-memory.db` ao terminar. Nunca consultar nem alterar o `preference.db` real para investigar teste.

## LangGraph Studio

Subir o servidor local:

```bash
npm run langgraph:serve
```

O servidor local expõe a API em `http://localhost:2024` e o Studio conecta com `baseUrl` apontando para esse endereço. O grafo registrado é `song_highlights`.

Se o Studio abrir sem agente conectado, conferir nesta ordem:

1. servidor local rodando;
2. `baseUrl` do Studio apontando para o servidor local;
3. export `graph` em `src/graph/factory.ts` devolvendo o grafo compilado, não o kit `{ graph, preferenceService }`.

## Docker e Postgres

```bash
npm run docker:up
npm run docker:logs
npm run docker:down
```

Cuidado conhecido: o `container_name` fixo `song-recommender-postgres` pode conflitar com o container antigo da época do monorepo. O container antigo guarda o histórico no volume dele e deve ser reusado; não remover container nem volume para “resolver” conflito sem antes inspecionar origem e mounts.

Conferência rápida de saúde:

```bash
docker exec song-recommender-postgres pg_isready -U postgres -d song_recommender
```

## Git do incremento

```bash
git status --short
git diff --stat
git add tests/chat.e2e.test.ts
git commit -m "test: descricao curta do marco"
git push
git log --oneline -4
```

Para baixar escrita feita direto no GitHub:

```bash
git pull
git log --oneline -4
```
