import { Chord, Interval } from 'tonal';

import { MusicInputError } from './errors.js';
import { rootPositionChord } from './pitchClass.js';

export type ChordQuality =
  | 'Major'
  | 'Minor'
  | 'Dominant'
  | 'Diminished'
  | 'Half-diminished'
  | 'Augmented'
  | 'Suspended'
  | 'Power'
  | 'Unknown';

export type ChordInfo = {
  root: string;
  quality: ChordQuality;
  type?: string;
  notes: string[];
  intervals: string[];
  extensions: string[];
  bass?: string;
};

/**
 * Classifies a chord from its root-relative intervals. Tonal's own `quality` only knows
 * Major/Minor/Augmented/Diminished/Unknown, so it calls C13#11 "Major", F#m7b5 "Diminished" and
 * every sus chord "Unknown".
 */
export function chordQualityLabel(intervals: readonly string[]): ChordQuality {
  const ivs = new Set(intervals);
  const has = (s: string): boolean => ivs.has(s);

  if (has('3M')) {
    if (has('5A') && !has('5P')) return 'Augmented';
    if (has('7m')) return 'Dominant';
    return 'Major';
  }
  if (has('3m')) {
    if (has('5d') && !has('5P')) return has('7m') ? 'Half-diminished' : 'Diminished';
    return 'Minor';
  }
  if (has('4P') || has('2M')) return 'Suspended';
  if (has('5P') && ivs.size === 2) return 'Power';
  return 'Unknown';
}

export function parseChordSymbol(symbol: string): ChordInfo {
  const chord = Chord.get(symbol);
  if (chord.empty || chord.tonic === null || chord.tonic === '') {
    throw new MusicInputError(`Invalid chord symbol: ${symbol}`);
  }
  const rooted = rootPositionChord(symbol);

  const EXTENSION_DEGREES = new Set([7, 9, 11, 13]);
  const extensions = rooted.intervals.filter((iv) => {
    const parsed = Interval.get(iv);
    return !parsed.empty && EXTENSION_DEGREES.has(parsed.num);
  });

  return {
    root: chord.tonic,
    quality: chordQualityLabel(rooted.intervals),
    type: rooted.type !== '' ? rooted.type : undefined,
    notes: chord.notes,
    intervals: [...rooted.intervals],
    extensions,
    bass: chord.bass !== '' && chord.bass !== chord.tonic ? chord.bass : undefined,
  };
}
