import { type CallToolResult, type ContentBlock } from '@modelcontextprotocol/sdk/types.js';

/**
 * Builds a tool result whose text content carries the whole payload, not just a summary.
 *
 * Many MCP clients hand the model only `content` and never surface `structuredContent`, so a
 * summary-only text block hides most of the result. The spec asks tools that return structured
 * content to also return it serialized as JSON in a text block; this does that after the summary.
 */
export function toolResult(
  summary: string,
  data: Record<string, unknown>,
  extra: ContentBlock[] = [],
): CallToolResult {
  return {
    content: [
      { type: 'text', text: summary },
      ...extra,
      { type: 'text', text: JSON.stringify(data, null, 2) },
    ],
    structuredContent: data,
  };
}

type MidiPayload = { midiBase64: string } & Record<string, unknown>;

/**
 * Tool result for a generated MIDI file: the summary, the file itself as an embedded `audio/midi`
 * resource (so clients that handle binary resources can offer it as a download), and the JSON
 * payload, which repeats the bytes as `midiBase64` for clients that only read text.
 */
export function midiToolResult(summary: string, data: MidiPayload, name: string): CallToolResult {
  const bytes = Buffer.byteLength(data.midiBase64, 'base64');
  const slug =
    name
      .replace(/#/g, 'sharp')
      .replace(/[^A-Za-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'output';
  return toolResult(
    `${summary} File: ${slug}.mid (${bytes} bytes), base64 in \`midiBase64\`.`,
    data,
    [
      {
        type: 'resource',
        resource: {
          uri: `midi://generated/${slug}.mid`,
          mimeType: 'audio/midi',
          blob: data.midiBase64,
        },
      },
    ],
  );
}
