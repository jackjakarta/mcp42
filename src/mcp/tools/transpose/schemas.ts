import { z } from 'zod';

export const inputSchema = z
  .object({
    subject: z
      .union([z.string().min(1), z.array(z.string().min(1)).min(1)])
      .describe(
        'A note ("C4"), a chord symbol ("Cmaj7"), or an array of chord symbols. Notes use scientific pitch (letter + accidentals + octave).',
      ),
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
        'Target like "G", "Bb", or a key like "Eb major" / "C minor". A bare tonic is measured from the subject\'s root (a chord array\'s first chord). A key with a mode moves a chord array key-to-key: from its detected key, via the relative major/minor if the modes differ.',
      ),
  })
  .refine((v) => (v.interval === undefined) !== (v.targetKey === undefined), {
    message: 'Provide exactly one of `interval` or `targetKey`.',
  });

export const outputSchema = z.object({
  kind: z.enum(['note', 'chord', 'chords']).describe('Detected subject kind.'),
  value: z
    .union([z.string(), z.array(z.string())])
    .describe('Transposed value, same shape as the input subject.'),
  interval: z.string().describe('The interval applied (resolved from `targetKey` if used).'),
  reference: z
    .string()
    .optional()
    .describe(
      'What the interval was measured from (only when `targetKey` is used), e.g. "C major (detected key)".',
    ),
});

export type TransposeToolInput = z.infer<typeof inputSchema>;
export type TransposeToolOutput = z.infer<typeof outputSchema>;
