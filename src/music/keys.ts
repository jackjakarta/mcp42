import { Interval, Key, Mode, Note } from 'tonal';

import { MusicInputError } from './errors.js';
import { chordQualityKey } from './pitchClass.js';

export type KeyMode = 'major' | 'minor';

export type DiatonicChord = {
  degree: number;
  roman: string;
  symbol: string;
};

export type KeyInfo = {
  signature: string;
  scale: string[];
  diatonicChords: DiatonicChord[];
  primary: string[];
  secondaryDominants: string[];
};

const ROMAN_MAJOR = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
const ROMAN_MINOR = ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'];

function buildDiatonicChords(
  triads: readonly string[],
  romans: readonly string[],
): DiatonicChord[] {
  return triads.map((symbol, i) => ({
    degree: i + 1,
    roman: romans[i] ?? '',
    symbol,
  }));
}

function pickPrimary(triads: readonly string[]): string[] {
  return [triads[0] ?? '', triads[3] ?? '', triads[4] ?? ''];
}

export function getKeyDetails(tonic: string, mode: KeyMode): KeyInfo {
  if (mode === 'major') {
    const k = Key.majorKey(tonic);
    if (k.scale.length === 0) {
      throw new MusicInputError(`Invalid key: ${tonic} major`);
    }
    return {
      signature: k.keySignature,
      scale: [...k.scale],
      diatonicChords: buildDiatonicChords(k.triads, ROMAN_MAJOR),
      primary: pickPrimary(k.triads),
      secondaryDominants: k.secondaryDominants.filter((s) => s !== ''),
    };
  }

  const k = Key.minorKey(tonic);
  if (k.natural.scale.length === 0) {
    throw new MusicInputError(`Invalid key: ${tonic} minor`);
  }
  return {
    signature: k.keySignature,
    scale: [...k.natural.scale],
    diatonicChords: buildDiatonicChords(k.natural.triads, ROMAN_MINOR),
    primary: pickPrimary(k.natural.triads),
    secondaryDominants: k.natural.secondaryDominants.filter((s) => s !== ''),
  };
}

const MODE_NAMES = ['ionian', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian', 'locrian'];
const MAJOR_SCALE_INTERVALS = ['1P', '2M', '3M', '4P', '5P', '6M', '7M'];
const UPPER_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const KEY_OR_MODE = /^([A-Ga-g][b#x]*)\s+([A-Za-z]+)$/;

/**
 * Roman numeral for a modal degree, with b/# marking where the mode departs from the major scale
 * (Dorian: i ii bIII IV v vi° bVII). Major and minor keep the plain key-relative numerals instead.
 */
function modalRoman(degree: number, modeInterval: string, triad: string): string {
  const numeral = UPPER_NUMERALS[degree] ?? '';
  const diff =
    (Interval.semitones(modeInterval) ?? 0) -
    (Interval.semitones(MAJOR_SCALE_INTERVALS[degree] ?? '1P') ?? 0);
  const accidental = diff < 0 ? 'b' : diff > 0 ? '#' : '';
  const quality = chordQualityKey(triad);
  const minorish = quality === 'min' || quality === 'dim';
  const suffix = quality === 'dim' ? '°' : quality === 'aug' ? '+' : '';
  return `${accidental}${minorish ? numeral.toLowerCase() : numeral}${suffix}`;
}

/**
 * Diatonic triads for "<tonic> <mode>", where mode is major, minor, or one of the seven church
 * modes. Ionian and Aeolian are routed through the major/minor key path so their numerals match.
 */
export function getDiatonicChordsForKey(input: string): DiatonicChord[] {
  const m = KEY_OR_MODE.exec(input.trim());
  const tonic = m?.[1] !== undefined ? Note.get(m[1]) : undefined;
  const modeName = m?.[2]?.toLowerCase();
  if (tonic === undefined || tonic.empty || modeName === undefined) {
    throw new MusicInputError(
      `Invalid key: ${input}. Expected "<tonic> <mode>", e.g. "C major", "A minor", "D dorian".`,
    );
  }
  if (modeName === 'major' || modeName === 'ionian') {
    return getKeyDetails(tonic.pc, 'major').diatonicChords;
  }
  if (modeName === 'minor' || modeName === 'aeolian') {
    return getKeyDetails(tonic.pc, 'minor').diatonicChords;
  }
  if (!MODE_NAMES.includes(modeName)) {
    throw new MusicInputError(
      `Unknown mode: ${modeName}. Use major, minor, ${MODE_NAMES.join(', ')}.`,
    );
  }
  const { intervals } = Mode.get(modeName);
  return Mode.triads(modeName, tonic.pc).map((symbol, i) => ({
    degree: i + 1,
    roman: modalRoman(i, intervals[i] ?? '1P', symbol),
    symbol,
  }));
}
