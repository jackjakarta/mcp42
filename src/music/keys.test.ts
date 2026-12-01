import { describe, expect, it } from 'vitest';

import { MusicInputError } from './errors.js';
import { getDiatonicChordsForKey } from './keys.js';

const romans = (key: string): string[] => getDiatonicChordsForKey(key).map((c) => c.roman);
const symbols = (key: string): string[] => getDiatonicChordsForKey(key).map((c) => c.symbol);

describe('getDiatonicChordsForKey', () => {
  it('keeps major and minor numerals', () => {
    expect(romans('C major')).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']);
    expect(romans('A minor')).toEqual(['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII']);
  });

  it('routes ionian/aeolian through major/minor', () => {
    expect(getDiatonicChordsForKey('C ionian')).toEqual(getDiatonicChordsForKey('C major'));
    expect(getDiatonicChordsForKey('A aeolian')).toEqual(getDiatonicChordsForKey('A minor'));
  });

  it('supports church modes with b/# numerals', () => {
    expect(symbols('D dorian')).toEqual(['Dm', 'Em', 'F', 'G', 'Am', 'Bdim', 'C']);
    expect(romans('D dorian')).toEqual(['i', 'ii', 'bIII', 'IV', 'v', 'vi°', 'bVII']);
    expect(romans('F lydian')).toEqual(['I', 'II', 'iii', '#iv°', 'V', 'vi', 'vii']);
    expect(romans('G mixolydian')).toEqual(['I', 'ii', 'iii°', 'IV', 'v', 'vi', 'bVII']);
    expect(romans('E phrygian')).toEqual(['i', 'bII', 'bIII', 'iv', 'v°', 'bVI', 'bvii']);
    expect(romans('B locrian')).toEqual(['i°', 'bII', 'biii', 'iv', 'bV', 'bVI', 'bvii']);
  });

  it('is case-insensitive on the mode', () => {
    expect(romans('D Dorian')).toEqual(romans('D dorian'));
  });

  it('rejects unknown modes and malformed keys', () => {
    expect(() => getDiatonicChordsForKey('C banana')).toThrow(MusicInputError);
    expect(() => getDiatonicChordsForKey('Dorian')).toThrow(MusicInputError);
  });
});
