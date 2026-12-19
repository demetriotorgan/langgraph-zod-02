# 05 — Decisões, dívidas e riscos

## Decisões tomadas

| Decisão | Motivo |
| --- | --- |
| Repositório dedicado `demetriotorgan/langgraph-zod-02` | Separar o projeto do monorepo defasado e desorganizado, com cópia limpa a partir dos arquivos locais atuais. |
| Congelar o monorepo antes de migrar | Preservar o estado conhecido antes de reorganizar; excluir a pasta antiga só depois da casa nova provada. |
| SQLite para preferências e Postgres para histórico/memória | Dois bancos por motivo pedagógico: praticar preferências estruturadas, histórico de conversa e, na última aula, memória longa. |
| Testes conferem preferências via `getSummary` | É o contrato estruturado que a aplicação entrega hoje; `store.search` pertence à etapa final. |
| Sumarização como `it.todo` explícito | A última aula ainda não foi realizada; a pendência fica visível sem fingir implementação. |
| Ordem 5, 4, 3 e última aula | Atacar do mais próximo e já provado para o redesenho maior, fechando o estado intermediário antes de avançar no curso. |
| Diário por incremento | Retomada sem depender de memória de conversa, mesmo com interrupções longas. |

## Dívidas conscientes

1. **Teste 3 ainda na língua antiga.** Será redesenhado no passo 3 do roteiro.
2. **Testes 4 e 5 provam menos que os títulos.** Serão fortalecidos nos passos 2 e 1 do roteiro, respectivamente.
3. **Sumarização stub.** `summarizationNode` não resume e `needsSummarization` é sempre `false`, aguardando a última aula.
4. **Store do Postgres sem uso funcional.** Injetado na compilação, sem `store.put/search` nos nós, aguardando a última aula.
5. **Fechamento de recursos do Postgres nos testes.** O processo da suíte demora mais que os testes, com hipótese de pool de conexões segurando o processo aberto. Não bloqueia, mas deve ser tratado.
6. **Pasta antiga no monorepo.** O recomendador antigo ainda existe dentro do monorepo; excluir só em commit separado, preservando os outros projetos e suas alterações locais.
7. **Outros projetos do monorepo.** `langchain`, `openrouter` e `Agendamento Médico` têm alterações locais a tratar cada um na sua vez.
8. **Volume e rede vazios do Docker.** A tentativa de subir o compose na pasta nova criou volume e rede vazios antes de falhar por conflito de nome do container. Limpeza posterior, sem tocar no volume que guarda o histórico.
9. **Linha antiga comentada em `factory.ts`.** O export anterior do grafo ficou comentado; o aprendizado deve morar no diário, não em código morto.
10. **README e inventário desatualizados.** Descrevem estados anteriores do projeto e não são fonte fiel do código atual.

## Riscos e cuidados

- **Repositório público.** Não commitar `.env`, banco local, chaves ou valores de credencial. Conferir a lista staged antes de commit grande.
- **Histórico do monorepo.** Um banco local de preferências entrou num commit de congelamento do monorepo e foi removido da árvore atual depois; o histórico antigo ainda o contém. Se houver dado pessoal nele, avaliar limpeza de histórico ou privacidade do repositório.
- **Credencial local de banco em código/compose.** O projeto público contém configuração local de Postgres. Não registrar valores em artefatos; avaliar mover para ambiente quando o projeto deixar de ser só estudo local.
- **Modelo real nos testes.** Asserções devem provar contrato e comportamento, sem exigir grafia única nem resposta palavra por palavra.
- **Um escritor por branch.** Quando houver escrita direta no GitHub, o trabalho local precisa estar commitado ou claramente separado; depois, baixar com `git pull` e conferir o log.
- **Não antecipar a última aula.** Implementar sumarização ou store antes da aula mistura etapas de novo. O `it.todo` guarda o lugar.
