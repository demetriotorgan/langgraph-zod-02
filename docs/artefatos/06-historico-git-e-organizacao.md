# 06 — Histórico Git e organização

## Origem

O projeto vivia num monorepo com todos os projetos da pós, defasado no GitHub e com alterações locais importantes. A cópia limpa partiu dos arquivos locais atuais, não de um clone do estado antigo.

Sequência executada:

1. Commitar o monorepo como estava e deixá-lo congelado.
2. Corrigir o banco local que entrou no versionamento, removendo-o da árvore atual e ignorando arquivos de banco.
3. Criar cópia limpa em `~/Projetos/EgnIA/recomendador-de-musica`, sem `node_modules`, sem `.env` versionado e sem banco versionado.
4. Inicializar Git na branch `main` e conferir a lista staged antes do primeiro commit.
5. Publicar no repositório dedicado `demetriotorgan/langgraph-zod-02`.
6. Provar o projeto rodando na casa nova: Studio, chat, memória e testes 1 e 2.

A pasta antiga dentro do monorepo ainda não foi excluída. A exclusão é um passo separado, depois que a casa nova estiver provada por completo, preservando os demais projetos do monorepo.

## Commits relevantes

| Commit | Significado |
| --- | --- |
| `e319908` | Estado inicial migrado do monorepo da pós para o repositório dedicado. |
| `c3ac4ac` | Correção do export do grafo compilado para o LangGraph Studio. |
| `fc77491` | Teste 1 alinhado ao SQLite, com isolamento do banco de teste. |
| `2014bfa` | Diário do Dia 02 registrando o teste 1. |
| `9805b12` | Teste 2 mesclando preferências em múltiplas trocas. |
| `48452e9` | Sumarização registrada como `it.todo` explícito. |
| `e69a7a4` | Diário do Dia 02 atualizado com o teste 2. |
| `1c5f068` | Repositório de artefatos iniciado, com o roteiro 5-4-3-última aula. |
| `c1f54ee` | Teste 5 de histórico fortalecido e verde, provando as duas trocas completas. |
| `a6fc218` | Diário do Dia 03 e artefatos atualizados com o teste 5 fechado. |
| `ba26580` | Teste 4 provando que pergunta simples não extrai preferências. |
| `e801e17` | Diário do Dia 03 e artefatos atualizados com o teste 4 fechado. |
| `5e13114` | Teste 3 recuperando contexto em nova sessão, separando usuário de thread, com exemplo de idade no prompt. |
| `8b7da4e` | Normalização de acentos ao conferir gêneros salvos no teste 2. |

## Regras de coordenação

- Antes de commit, conferir `git status --short` e o que realmente mudou.
- Preferir `git add` do arquivo do incremento a `git add .`, para não arrastar mudança fora do marco.
- Mensagem de commit é afirmação e também precisa de conferência: o arquivo commitado deve conter o que a mensagem diz.
- Depois de escrita direta no GitHub, baixar com `git pull` e conferir `git log --oneline` antes de continuar editando localmente.
- Push recusado por rede ou DNS não apaga commit local. Confirmar com `git status -sb` quantos commits estão à frente e repetir só o push quando a rede voltar.
- Banco local, `.env` e `node_modules` nunca entram no versionamento.
