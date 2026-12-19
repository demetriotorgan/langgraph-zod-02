# Artefatos do projeto — Recomendador de Música

Este diretório é o repositório de artefatos de aprendizagem do projeto do módulo 02 da pós-graduação em Engenharia de IA. Ele organiza, em arquivos separados, o que já sabemos, o que já foi provado, o que falta implementar e em que ordem atacar as pendências.

A ideia é simples: quando o tempo do curso for interrompido pelo trabalho, a retomada não depende de lembrar a conversa. Basta abrir este índice, ler o estado atual e seguir o roteiro.

## Como usar

1. Comece por `01-visao-geral-e-estado-atual.md` para recuperar o contexto.
2. Use `04-roteiro-testes-5-4-3-ultima-aula.md` como plano de execução das pendências.
3. Consulte `02-arquitetura-e-memoria.md` quando a dúvida for sobre como o grafo, o SQLite e o Postgres se relacionam.
4. Consulte `03-testes-e-evidencias.md` para ver o que cada teste prova e quais evidências já foram colhidas.
5. Consulte `05-decisoes-dividas-e-riscos.md` antes de mexer em organização, Git, Docker ou exposição do repositório.
6. Use `06-historico-git-e-organizacao.md` para rastrear commits e a migração do monorepo.
7. Use `07-comandos-e-operacao.md` para rodar testes, Studio e Docker sem reconstruir os comandos de memória.

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| `01-visao-geral-e-estado-atual.md` | Objetivo do projeto, contexto do módulo, estado atual e ponto de retomada. |
| `02-arquitetura-e-memoria.md` | Grafo, nós, schemas Zod, SQLite, Postgres, checkpointer, store e fronteiras entre eles. |
| `03-testes-e-evidencias.md` | Mapa dos testes, o que cada um prova, evidências de debug e critérios de verde. |
| `04-roteiro-testes-5-4-3-ultima-aula.md` | Roteiro executável na ordem combinada: teste 5, teste 4, teste 3 e última aula. |
| `05-decisoes-dividas-e-riscos.md` | Decisões tomadas, dívidas conscientes, riscos e pendências fora do roteiro principal. |
| `06-historico-git-e-organizacao.md` | Migração do monorepo, commits relevantes e regras de coordenação Git. |
| `07-comandos-e-operacao.md` | Comandos de teste, Studio, Docker, Git e conferências rápidas. |

## Regras de manutenção

- Cada incremento fechado atualiza o arquivo correspondente e o diário de desenvolvimento.
- Evidência vem antes de conclusão: log, debug, consulta ao banco ou commit conferido.
- Título de teste é contrato: ele só promete o que as asserções provam.
- Exigência de aula futura vira `it.todo` explícito, não promessa escondida em outro teste.
- Artefato histórico é consulta, não regra. O `README.md` da raiz e `docs/inventario.md` descrevem estados anteriores e não devem ser tomados como descrição fiel do código atual.
- Segredos nunca entram nestes arquivos: sem chaves, sem valores de credencial, sem conteúdo de `.env`.
