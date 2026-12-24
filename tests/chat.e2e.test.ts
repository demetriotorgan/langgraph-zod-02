import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { HumanMessage } from '@langchain/core/messages';
import { buildGraph } from '../src/graph/factory.ts';
import { unlinkSync, existsSync } from 'node:fs';

describe('Chat de Recomendação Musical - Testes E2E', () => {
  let graph: any;
  let preferenceService: any;
  const testDbPath = './test-memory.db';

  before(async () => {
    if (existsSync(testDbPath)) {
      unlinkSync(testDbPath);
    }

    const built = await buildGraph(testDbPath);
    graph = built.graph;
    preferenceService = built.preferenceService;
  });

  after(async () => {
    await preferenceService?.close();
    if (existsSync(testDbPath)) {
      unlinkSync(testDbPath);
    }
  });

  it('Deve extrair e salvar preferências do usuário', async () => {
    const testThreadId = `test-user-${Date.now()}`;
    const config = {
      configurable: { thread_id: testThreadId },
      context: { userId: testThreadId }
    };

    const response = await graph.invoke(
      {
        messages: [new HumanMessage('Oi! Meu nome é Alex e eu amo rock e metal')],
        userId: testThreadId,
      },
      config
    );

    assert.ok(response.messages.length > 0, 'Deve ter mensagens de resposta');

    const lastMessage = response.messages.at(-1);
    assert.equal(lastMessage._getType(), 'ai', 'Última mensagem deve ser da IA');

    const content = lastMessage.content.toLowerCase();
    assert.ok(
      content.includes('alex') || content.includes('rock') || content.includes('metal'),
      'Resposta deve reconhecer as preferências'
    );

    const savedPreferences = await preferenceService.getSummary(testThreadId);

    assert.ok(savedPreferences, 'Preferências devem estar salvas');
    assert.equal(savedPreferences.name, 'Alex', 'Nome deve estar salvo');

    const genres = (savedPreferences.favoriteGenres ?? []).map((g: string) => g.toLowerCase());
    assert.ok(genres.includes('rock'), 'Gênero rock deve estar salvo');
    assert.ok(genres.includes('metal'), 'Gênero metal deve estar salvo');
  });

  it('Deve mesclar preferências em múltiplas trocas', async () => {
    const testThreadId = `test-user-${Date.now()}`;
    const config = {
      configurable: { thread_id: testThreadId },
      context: { userId: testThreadId }
    };

    await graph.invoke(
      {
        messages: [new HumanMessage('Oi! Sou a Sarah e adoro indie e eletrônica')],
        userId: testThreadId,
      },
      config
    );

    const response2 = await graph.invoke(
      {
        messages: [new HumanMessage('Gosto especialmente de Tame Impala e Daft Punk')],
        userId: testThreadId,
      },
      config
    );

    assert.ok(response2.messages.length >= 4, 'Histórico deve manter as duas trocas');
    const savedPreferences = await preferenceService.getSummary(testThreadId);

    assert.ok(savedPreferences, 'Preferências devem estar salvas');
    assert.equal(savedPreferences.name, 'Sarah', 'Nome deve estar salvo');

    const genres = (savedPreferences.favoriteGenres ?? []).map((g: string) =>
      g.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    );
    assert.ok(genres.includes('indie'), 'Gênero indie deve estar salvo');
    assert.ok(
      genres.includes('eletronica') || genres.includes('electronic'),
      'Gênero eletrônica deve estar salvo'
    );

    const bands = (savedPreferences.favoriteBands ?? []).map((b: string) => b.toLowerCase());
    assert.ok(bands.includes('tame impala'), 'Banda Tame Impala deve estar salva');
    assert.ok(bands.includes('daft punk'), 'Banda Daft Punk deve estar salva');
  });  

  it('Deve recuperar contexto em nova sessão', async () => {
    const userId = `test-user-${Date.now()}`;
    const firstThreadId = `${userId}-sessao-1`;
    const secondThreadId = `${userId}-sessao-2`;

    const firstConfig = {
      configurable: { thread_id: firstThreadId },
      context: { userId }
    };

    const secondConfig = {
      configurable: { thread_id: secondThreadId },
      context: { userId }
    };

    await graph.invoke(
      {
        messages: [new HumanMessage('Meu nome é Marcus, tenho 28 anos e adoro jazz e blues')],
        userId,
      },
      firstConfig
    );

    const savedPreferences = await preferenceService.getSummary(userId);

    assert.ok(savedPreferences, 'Preferências devem estar salvas');
    assert.equal(savedPreferences.name, 'Marcus', 'Nome deve estar salvo');
    assert.equal(savedPreferences.age, 28, 'Idade deve estar salva');

    const genres = (savedPreferences.favoriteGenres ?? []).map((g: string) => g.toLowerCase());
    assert.ok(genres.includes('jazz'), 'Gênero jazz deve estar salvo');
    assert.ok(genres.includes('blues'), 'Gênero blues deve estar salvo');

    const response2 = await graph.invoke(
      {
        messages: [new HumanMessage('Oi de novo! Pode me recomendar algo para ouvir hoje?')],
        userId,
      },
      secondConfig
    );

    assert.equal(
      response2.messages.length,
      2,
      'Nova sessão deve começar com histórico novo, sem a conversa anterior'
    );

    const lastMessage = response2.messages.at(-1);
    assert.equal(lastMessage._getType(), 'ai', 'Última mensagem deve ser da IA');

    const content = String(lastMessage.content).toLowerCase();
    assert.ok(
      content.includes('marcus') || content.includes('jazz') || content.includes('blues'),
      'Nova sessão deve recuperar o contexto do usuário'
    );
  });

  it('Deve responder perguntas simples sem extrair preferências', async () => {
    const testThreadId = `test-user-${Date.now()}`;
    const config = {
      configurable: { thread_id: testThreadId },
      context: { userId: testThreadId }
    };

    const response = await graph.invoke(
      {
        messages: [new HumanMessage('Qual é sua música favorita?')],
        userId: testThreadId,
      },
      config
    );

    assert.ok(response.messages.length > 0, 'Deve ter resposta');
    const savedPreferences = await preferenceService.getSummary(testThreadId);

    assert.equal(
      savedPreferences,
      null,
      'Pergunta simples não deve criar preferências salvas'
    );
  });

  it('Deve manter histórico da conversa', async () => {
    const testThreadId = `test-user-${Date.now()}`;
    const config = {
      configurable: { thread_id: testThreadId },
      context: { userId: testThreadId }
    };

    await graph.invoke(
      {
        messages: [new HumanMessage('Oi, sou Taylor e adoro música pop')],
        userId: testThreadId,
      },
      config
    );

    const response2 = await graph.invoke(
      {
        messages: [new HumanMessage('Pode recomendar algo animado?')],
        userId: testThreadId,
      },
      config
    );

    assert.ok(
      response2.messages.length >= 4,
      'Histórico deve manter as duas trocas completas'
    );

    const humanMessages = response2.messages
      .filter((msg: any) => msg._getType() === 'human')
      .map((msg: any) => String(msg.content).toLowerCase());


    assert.ok(
      humanMessages.some(
        (content: string) => content.includes('taylor') && content.includes('pop')
      ),
      'Histórico deve manter a primeira troca, Taylor e pop'
    );
    assert.ok(
      humanMessages.some((content: string) => content.includes('animado')),
      'Histórico deve manter a segunda troca, pedido animado'
    );

    const lastMessage = response2.messages[response2.messages.length - 1];
    assert.equal(
      lastMessage._getType(),
      'ai',
      'Última mensagem do histórico deve ser da IA'
    );
  });

  it('Deve resumir histórico e persistir memória de longa duração no Postgres', async()=>{
    const userId = 'test-taylor';
    const threadId = `${userId}-${Date.now()}`;
    const config = {
      configurable: {thread_id: threadId},
      context:{userId}
    };
    await graph.invoke(
      {
        messages:[
          new HumanMessage('Oi, sou Taylor e adoro musica pop'),
          new HumanMessage('poderia me recomendar alguma banda de pop punk'),
          new HumanMessage('tenho 30 anos e gosto muito da banda Blink 182'),
          new HumanMessage('Adoro guitarra'),
          new HumanMessage('Sou fã do Tom Delonge'),
          new HumanMessage('e amoa  música All the Small things'),
        ],
        userId,
      },
      config
    );
  });
});
