import { z } from 'zod/v3';

export const SummarySchema = z.object({
  name: z.string().optional().describe('Nome do usuário'),
  age: z.number().optional().describe('Idade do usuário'),
  favoriteGenres: z.array(z.string()).optional().describe('Gêneros musicais favoritos mencionados'),
  favoriteBands: z.array(z.string()).optional().describe('Bandas ou artistas favoritos mencionados'),
  keyPreferences: z.string().describe('Sumário conciso das preferências musicais, padrões de humor e hábitos'),
  importantContext: z.string().optional().describe('Qualquer outro contexto importante sobre o usuário'),
});

export type ConversationSummary = z.infer<typeof SummarySchema>;

export const getSummarizationSystemPrompt = () => {
  return JSON.stringify({
    role: 'Sumarizador de conversação para preferências musicais',

    tarefa: 'Analisar conversa e extrair preferências musicais estruturadas',

    campos_para_extrair: {
      name: 'Nome declarado pelo usuário',
      age: 'Idade declarada pelo usuário, somente se ele disser',
      favoriteGenres: 'Gêneros que o USUÁRIO declarou gostar',
      favoriteBands: 'Bandas/artistas que o USUÁRIO declarou gostar',
      keyPreferences: 'Sumário de 2-4 frases apenas com o que o usuário declarou sobre seus gostos e contexto de escuta',
      importantContext: 'Outros detalhes declarados pelo usuário'
    },

    regras: [
      'Combinar informações duplicadas',
      'Extrair somente o que o USUÁRIO declarou sobre si nas mensagens dele',
      'NUNCA incluir bandas, artistas, músicas ou gêneros que a IA recomendou, sugeriu ou mencionou',
      'Não inventar idade, títulos de músicas, hábitos, humor ou contexto que não estejam nas mensagens do usuário',
      'Se atualizando sumário anterior, preservar apenas informações declaradas pelo usuário e remover recomendações da IA que tenham entrado como preferência',
      'Incluir apenas informações explicitamente declaradas pelo usuário'
    ]
  });
};

export const getSummarizationUserPrompt = (
  conversationHistory: Array<{ role: string; content: string }>,
  previousSummary?: ConversationSummary
) => {
  return JSON.stringify({
    conversa: conversationHistory.map(msg => `${msg.role}: ${msg.content}`).join('\n'),
    sumario_anterior: previousSummary || 'Nenhum',
    instrucoes: [
      'Atualizar sumário com novas informações desta conversa',
      'Preservar info existente não discutida nas novas mensagens'
    ]
  });
};
