# 01 — Visão geral e estado atual

## O que é o projeto

O Recomendador de Música é um projeto de estudo do módulo 02 da pós-graduação em Engenharia de IA. Ele usa LangGraph e Zod para construir um chat que conversa sobre música, extrai preferências do usuário em formato estruturado, salva essas preferências e mantém histórico de conversa.

O módulo é dirigido a testes: o projeto começa pelo teste quebrando e o código é ajustado até passar. Por isso, o trabalho atual não é “fazer o teste passar a qualquer custo”, e sim confrontar o que cada teste pede com o que a aplicação realmente entrega em cada etapa do módulo.

## Contexto de aprendizagem

- O curso é o motor de aprender coisas novas; o projeto comercial principal tem prioridade de tempo.
- O estudo avança em blocos pequenos, com um marco por vez, para poder retomar sem perder o fio.
- Cada incremento vira registro no diário de desenvolvimento.
- A última aula do módulo se chama **“Resumindo histórico de mensagens e persistência de longa duração usando Postgres”** e ainda não foi realizada.

## Estado atual em 21/12/2026

- O projeto saiu do monorepo da pós e ganhou repositório dedicado: `demetriotorgan/langgraph-zod-02`.
- A pasta local de trabalho é `~/Projetos/EgnIA/recomendador-de-musica`.
- O LangGraph Studio abre o chat e o grafo `song_highlights` depois da correção do export em `src/graph/factory.ts`.
- A aplicação conversa, extrai preferências estruturadas, salva no SQLite e mantém histórico por thread no Postgres.
- Testes 1, 2, 5, 4 e 3 estão alinhados à aplicação e verdes isolados. Em 21/12/2026, o teste 5, de histórico, foi fortalecido para provar as duas trocas completas na mesma thread, commit `c1f54ee`; o teste 4 passou a provar que pergunta simples não cria preferências salvas, commit `ba26580`; e o teste 3 foi redesenhado separando `userId` de `thread_id`, provando recuperação de contexto em nova sessão, commit `5e13114`, com exemplo de idade no prompt. A suíte completa deu 4 verdes, 1 todo e teste 2 vermelho por grafia de gênero com/sem acento; a asserção foi normalizada e o teste 2 ficou verde isolado, commit `8b7da4e`. Falta a suíte completa final esperando 5 verdes e 1 todo.
- A sumarização e a memória longa no Postgres estão registradas como `it.todo`, aguardando a última aula.

## Ponto de retomada

A ordem combinada para fechar as pendências antes de retomar as aulas é:

1. ~~Teste 5 — histórico da conversa.~~ Fechado em 21/12/2026, commit `c1f54ee`.
2. ~~Teste 4 — responder sem extrair preferências.~~ Fechado em 21/12/2026, commit `ba26580`.
3. ~~Teste 3 — recuperar contexto em nova sessão.~~ Fechado em 21/12/2026, commit `5e13114`; normalização de acentos do teste 2 em `8b7da4e`.
4. Suíte completa final em terminal comum, esperando 5 verdes e 1 todo. **Próximo passo.**
5. Última aula — transformar o `it.todo` de sumarização e memória longa no Postgres em teste dirigido pelo conteúdo da aula.

O roteiro detalhado está em `04-roteiro-testes-5-4-3-ultima-aula.md`.

## O que já foi destravado

O projeto estava parado havia semanas nos testes. O destravamento veio de separar três coisas que estavam misturadas:

- capacidades que a aplicação já entrega;
- asserções escritas na língua de uma etapa futura do módulo;
- exigências mal expressas, como “nova sessão” sem separar usuário de thread.

Com essa separação, cada teste passou a ter uma classe clara: adaptar o teste ao contrato atual, fortalecer a prova do que já existe, redesenhar a exigência ou marcar a etapa futura como pendente explícita.
