import { describe, expect, it } from 'vitest';

import { midiToolResult, toolResult } from './result.js';

describe('toolResult', () => {
  it('repeats the structured payload as JSON text after the summary', () => {
    const data = { results: [{ slug: 'dorian' }] };
    const r = toolResult('1 mode(s) matched.', data);
    expect(r.structuredContent).toBe(data);
    expect(r.content[0]).toEqual({ type: 'text', text: '1 mode(s) matched.' });
    const last = r.content[r.content.length - 1];
    expect(last?.type === 'text' && JSON.parse(last.text)).toEqual(data);
  });
});

describe('midiToolResult', () => {
  it('embeds the file as an audio/midi resource', () => {
    const midiBase64 = Buffer.from('MThd....').toString('base64');
    const r = midiToolResult('Scale MIDI.', { midiBase64, ppq: 480 }, 'scale-F#-major');
    const resource = r.content.find((c) => c.type === 'resource');
    expect(resource).toEqual({
      type: 'resource',
      resource: {
        uri: 'midi://generated/scale-Fsharp-major.mid',
        mimeType: 'audio/midi',
        blob: midiBase64,
      },
    });
    const first = r.content[0];
    expect(first?.type === 'text' && first.text).toContain('(8 bytes)');
  });
});
