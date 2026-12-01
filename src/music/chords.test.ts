import { describe, expect, it } from 'vitest';

import { parseChordSymbol } from './chords.js';
import { chordQualityKey } from './pitchClass.js';

describe('parseChordSymbol quality', () => {
  it.each([
    ['C', 'Major'],
    ['Cmaj7', 'Major'],
    ['C6', 'Major'],
    ['Am', 'Minor'],
    ['CmMaj7', 'Minor'],
    ['G7', 'Dominant'],
    ['C9', 'Dominant'],
    ['C13#11', 'Dominant'],
    ['C7b5', 'Dominant'],
    ['F#m7b5', 'Half-diminished'],
    ['Bdim', 'Diminished'],
    ['Bbdim7', 'Diminished'],
    ['Caug', 'Augmented'],
    ['C7#5', 'Augmented'],
    ['Gsus4', 'Suspended'],
    ['Csus2', 'Suspended'],
    ['G7sus4', 'Suspended'],
    ['C5', 'Power'],
  ])('%s is %s', (symbol, quality) => {
    expect(parseChordSymbol(symbol).quality).toBe(quality);
  });

  it('exposes the dictionary type name', () => {
    expect(parseChordSymbol('Gsus4').type).toBe('suspended fourth');
    expect(parseChordSymbol('F#m7b5').type).toBe('half-diminished');
  });
});

describe('parseChordSymbol slash chords', () => {
  it('reports intervals from the root, not the bass', () => {
    const info = parseChordSymbol('Dm7/C');
    expect(info.root).toBe('D');
    expect(info.bass).toBe('C');
    expect(info.intervals).toEqual(['1P', '3m', '5P', '7m']);
    expect(info.extensions).toEqual(['7m']);
    expect(info.quality).toBe('Minor');
  });

  it('keeps 6/9 chords intact (the slash is not a bass)', () => {
    const info = parseChordSymbol('C6/9');
    expect(info.bass).toBeUndefined();
    expect(info.intervals).toEqual(['1P', '3M', '5P', '6M', '9M']);
  });
});

describe('chordQualityKey slash chords', () => {
  it.each([
    ['F/C', 'maj'],
    ['Dm7/C', 'min7'],
    ['G7/B', 'dom7'],
    ['C/Bb', 'maj'],
  ])('%s is %s', (symbol, key) => {
    expect(chordQualityKey(symbol)).toBe(key);
  });
});
