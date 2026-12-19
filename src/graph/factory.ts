import { OpenRouterService } from '../services/openrouterService.ts';
import { config } from '../config.ts';
import { buildChatGraph } from './graph.ts';
import { createMemoryService } from '../services/memoryService.ts';
import { PreferencesService } from '../services/preferencesService.ts';

export async function buildGraph(dbPath: string = './preference.db') {
  const llmClient = new OpenRouterService(config);

  const memoryService = await createMemoryService();
  const preferenceService = new PreferencesService(dbPath);

  const graph = buildChatGraph(
    llmClient,
    preferenceService, 
    memoryService
  );

  return {
    graph,
    preferenceService,
    // memoryService: {
    //   store: {
    //     search: (arg1: any, arg2: any) => Promise.resolve([])
    //   }
    // },
  };
}

// export const graph = async () => buildGraph();
export const graph = async () => {
  const { graph } = await buildGraph();
  return graph;
};
export default graph;
