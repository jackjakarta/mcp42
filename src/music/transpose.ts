import { Chord, Interval, Note } from 'tonal';

import { MusicInputError } from './errors.js';
import { detectKey, type KeyMode } from './keyDetection.js';

export type TransposeBy = { interval: string } | { targetKey: string };

export type TransposeInput = string | string[];

export type TransposeResult =
  | { kind: 'note'; value: string; interval: string; reference?: string }
  | { kind: 'chord'; value: string; interval: string; reference?: string }
  | { kind: 'chords'; value: string[]; interval: string; reference?: string };

const SCIENTIFIC_PITCH = /^[A-Ga-g][b#x]*-?\d/;
const TARGET_KEY = /^([A-Ga-g][b#x]*)(?:\s+(major|minor))?$/i;

type TargetKey = { tonic: string; mode?: KeyMode };

/** What the transposition interval is measured from, plus a human-readable account of it. */
type Reference = { tonic: string; description: string };

export function parseTargetKey(raw: string): TargetKey {
  const m = TARGET_KEY.exec(raw.trim());
  const note = m?.[1] !== undefined ? Note.get(m[1]) : undefined;
  if (m === null || note === undefined || note.empty) {
    throw new MusicInputError(
      `Invalid target key: ${raw}. Expected a tonic like "Eb" or a key like "Eb major" / "C minor".`,
    );
  }
  const mode = m[2]?.toLowerCase() as KeyMode | undefined;
  return mode !== undefined ? { tonic: note.pc, mode } : { tonic: note.pc };
}

function chordTonic(symbol: string): string {
  const chord = Chord.get(symbol);
  if (chord.empty || chord.tonic === null || chord.tonic === '') {
    throw new MusicInputError(`Invalid chord symbol: ${symbol}`);
  }
  return chord.tonic;
}

function rootReference(subject: TransposeInput): Reference {
  if (Array.isArray(subject)) {
    const first = subject[0];
    if (first === undefined) {
      throw new MusicInputError('Cannot transpose an empty chord array');
    }
    const tonic = chordTonic(first);
    return { tonic, description: `${tonic} (root of the first chord, ${first})` };
  }
  if (SCIENTIFIC_PITCH.test(subject)) {
    const note = Note.get(subject);
    if (note.empty) {
      throw new MusicInputError(`Invalid note: ${subject}`);
    }
    return { tonic: note.pc, description: `${note.pc} (pitch class of ${subject})` };
  }
  const tonic = chordTonic(subject);
  return { tonic, description: `${tonic} (root of ${subject})` };
}

/**
 * A key-to-key move for a progression: measure from its detected key, switching to the relative
 * major/minor when the target names the other mode. Transposition never changes mode, so this
 * keeps vi–IV–I–V a vi–IV–I–V whether the detector called it A minor or C major (they often tie).
 */
function keyReference(chords: string[], targetMode: KeyMode): Reference | undefined {
  const top = detectKey({ chords })[0];
  if (top === undefined) return undefined;
  const [tonic, mode] = top.key.split(' ');
  if (tonic === undefined || (mode !== 'major' && mode !== 'minor')) return undefined;
  if (mode === targetMode) {
    return { tonic, description: `${top.key} (detected key)` };
  }
  const relative = Note.transpose(tonic, mode === 'minor' ? '3m' : '-3m');
  return {
    tonic: relative,
    description: `${relative} ${targetMode} (relative ${targetMode} of the detected key, ${top.key})`,
  };
}

function resolveTarget(
  subject: TransposeInput,
  rawTarget: string,
): { interval: string; reference: string } {
  const target = parseTargetKey(rawTarget);
  const ref =
    (Array.isArray(subject) && target.mode !== undefined
      ? keyReference(subject, target.mode)
      : undefined) ?? rootReference(subject);
  const interval = Interval.distance(ref.tonic, target.tonic);
  if (interval === '') {
    throw new MusicInputError(`Invalid target key: ${rawTarget}`);
  }
  return { interval, reference: ref.description };
}

function resolveInterval(
  subject: TransposeInput,
  by: TransposeBy,
): { interval: string; reference?: string } {
  if ('interval' in by) {
    const ivl = Interval.get(by.interval);
    if (ivl.empty) {
      throw new MusicInputError(`Invalid interval: ${by.interval}`);
    }
    return { interval: by.interval };
  }
  return resolveTarget(subject, by.targetKey);
}

export function transposeSubject(subject: TransposeInput, by: TransposeBy): TransposeResult {
  const { interval, reference } = resolveInterval(subject, by);
  const ref = reference !== undefined ? { reference } : {};

  if (Array.isArray(subject)) {
    const value = subject.map((c) => {
      const t = Chord.transpose(c, interval);
      if (t === '') {
        throw new MusicInputError(`Could not transpose chord ${c} by ${interval}`);
      }
      return t;
    });
    return { kind: 'chords', value, interval, ...ref };
  }

  if (SCIENTIFIC_PITCH.test(subject)) {
    const value = Note.transpose(subject, interval);
    if (value === '') {
      throw new MusicInputError(`Could not transpose note ${subject} by ${interval}`);
    }
    return { kind: 'note', value, interval, ...ref };
  }

  const value = Chord.transpose(subject, interval);
  if (value === '') {
    throw new MusicInputError(`Could not transpose chord ${subject} by ${interval}`);
  }
  return { kind: 'chord', value, interval, ...ref };
}
