import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { type CallToolResult } from '@modelcontextprotocol/sdk/types.js';

import { toolResult } from '../../result.js';
import { suggestSubstitutionsHandler } from './handler.js';
import { inputSchema, outputSchema } from './schemas.js';

export function registerSuggestSubstitutionsTool(server: McpServer): void {
  server.registerTool(
    'suggest-substitutions',
    {
      title: 'Suggest Substitutions',
      description:
        'Suggests tritone substitution, secondary dominant, borrowed chords, and modal interchange for a chord in a key.',
      inputSchema: inputSchema.shape,
      outputSchema: outputSchema.shape,
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    ({ chord, key }): CallToolResult => {
      const result = suggestSubstitutionsHandler(chord, key);
      const list = (subs: { symbol: string; roman: string }[]): string =>
        subs.length === 0 ? 'none' : subs.map((c) => `${c.symbol} (${c.roman})`).join(', ');
      const tritone = result.tritoneSub !== undefined ? list([result.tritoneSub]) : 'none';
      const secV =
        result.secondaryDominant !== undefined ? list([result.secondaryDominant]) : 'none';
      return toolResult(
        `Subs for ${chord} in ${key}: tritone sub ${tritone}; secondary dominant ${secV}; borrowed ${list(result.borrowedChords)}; modal interchange ${list(result.modalInterchange)}.`,
        result,
      );
    },
  );
}
