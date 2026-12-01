import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { type CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';

import { toolResult } from '../../result.js';
import { transposeProgressionHandler } from './handler.js';
import { inputSchema, outputSchema } from './schemas.js';

const innerInputSchema = z.object({
  chords: z.array(z.string().min(1)).min(1),
  interval: z.string().min(1).optional(),
  targetKey: z.string().min(1).optional(),
});

export function registerTransposeProgressionTool(server: McpServer): void {
  server.registerTool(
    'transpose-progression',
    {
      title: 'Transpose Progression',
      description:
        'Transposes a chord progression by an interval, to a target tonic (measured from the first chord\'s root), or to a target key like "D major" (measured from the progression\'s detected key).',
      inputSchema: innerInputSchema.shape,
      outputSchema: outputSchema.shape,
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    (rawInput): CallToolResult => {
      const { chords, interval, targetKey } = inputSchema.parse(rawInput);
      const result = transposeProgressionHandler(chords, interval, targetKey);
      return toolResult(`Transposed by ${result.interval}: ${result.chords.join(' ')}`, result);
    },
  );
}
