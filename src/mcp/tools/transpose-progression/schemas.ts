import { z } from 'zod';

export const inputSchema = z
  .object({
    chords: z.array(z.string().min(1)).min(1).describe('Chord progression to transpose.'),
    interval: z
      .string()
      .min(1)
      .optional()
      .describe('Interval like "P5", "M3", "-2M". Provide either `interval` or `targetKey`.'),
    targetKey: z
      .string()
      .min(1)
      .optional()
      .describe(
        'Target like "G" or a key like "G major" / "E minor". A bare tonic is measured from the first chord\'s root (Am–F–C–G to "C" gives Cm–Ab–Eb–Bb). A key with a mode moves key-to-key: from the progression\'s detected key, via the relative major/minor if the modes differ (Am–F–C–G to "D major" gives Bm–G–D–A).',
      ),
  })
  .refine((v) => (v.interval === undefined) !== (v.targetKey === undefined), {
    message: 'Provide exactly one of `interval` or `targetKey`.',
  });

export const outputSchema = z.object({
  chords: z.array(z.string()).describe('Transposed chord progression.'),
  interval: z.string().describe('The interval applied (resolved from `targetKey` if used).'),
  reference: z
    .string()
    .optional()
    .describe(
      'What the interval was measured from (only when `targetKey` is used), e.g. "C major (detected key)".',
    ),
});

export type TransposeProgressionInput = z.infer<typeof inputSchema>;
export type TransposeProgressionOutput = z.infer<typeof outputSchema>;
