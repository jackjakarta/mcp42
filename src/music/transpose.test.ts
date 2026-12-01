import { describe, expect, it } from 'vitest';

import { MusicInputError } from './errors.js';
import { transposeProgression } from './progressions.js';
import { transposeSubject } from './transpose.js';

describe('transposeSubject targetKey', () => {
  it('accepts "Eb major" for a single chord, same as "Eb"', () => {
    const long = transposeSubject('Cmaj7', { targetKey: 'Eb major' });
    const short = transposeSubject('Cmaj7', { targetKey: 'Eb' });
    expect(long.value).toBe('Ebmaj7');
    expect(long.value).toBe(short.value);
    expect(long.reference).toContain('root of Cmaj7');
  });

  it('accepts lowercase modes and tonics', () => {
    expect(transposeSubject('C4', { targetKey: 'd Minor' }).value).toBe('D4');
  });

  it('rejects unknown modes and bad tonics', () => {
    expect(() => transposeSubject('C', { targetKey: 'Eb dorian' })).toThrow(MusicInputError);
    expect(() => transposeSubject('C', { targetKey: 'H' })).toThrow(MusicInputError);
  });

  it('omits reference for interval-based transposition', () => {
    expect(transposeSubject('C', { interval: 'P5' }).reference).toBeUndefined();
  });
});

describe('transposeProgression targetKey', () => {
  const VI_IV_I_V = ['Am', 'F', 'C', 'G'];

  it('measures a bare tonic from the first chord root (unchanged behaviour)', () => {
    const r = transposeProgression(VI_IV_I_V, { targetKey: 'C' });
    expect(r.chords).toEqual(['Cm', 'Ab', 'Eb', 'Bb']);
    expect(r.reference).toContain('first chord');
  });

  it('moves key-to-key when the target names a mode', () => {
    expect(transposeProgression(VI_IV_I_V, { targetKey: 'C major' }).chords).toEqual(VI_IV_I_V);
    expect(transposeProgression(VI_IV_I_V, { targetKey: 'A minor' }).chords).toEqual(VI_IV_I_V);
    expect(transposeProgression(VI_IV_I_V, { targetKey: 'D major' }).chords).toEqual([
      'Bm',
      'G',
      'D',
      'A',
    ]);
  });

  it('goes through the relative key when modes differ', () => {
    const r = transposeProgression(['C', 'G', 'Am', 'F'], { targetKey: 'E minor' });
    expect(r.chords).toEqual(['G', 'D', 'Em', 'C']);
    expect(r.reference).toContain('relative minor');
  });
});
