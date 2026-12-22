import type { RiveFile } from '@rive-app/webgl2';
import { ARTBOARD, RIVE_FILE } from './vm-contract';

export type ArtboardMatch = 'exact' | 'normalized' | 'fuzzy';

export type ResolvedArtboard = {
  name: string;
  match: ArtboardMatch;
};

export function normalizeArtboardName(name: string): string {
  return name.replace(/\s+/g, ' ').trim();
}

function compactArtboardKey(name: string): string {
  return normalizeArtboardName(name).toLowerCase().replace(/\s+/g, '');
}

export function listArtboardNames(riveFile: RiveFile): string[] {
  const file = riveFile.getInstance();
  const names: string[] = [];
  for (let i = 0; i < file.artboardCount(); i += 1) {
    names.push(file.artboardByIndex(i).name);
  }
  return names;
}

function artboardExists(riveFile: RiveFile, name: string): boolean {
  return riveFile.getArtboard(name) != null;
}

export function resolveRuntimeArtboard(
  riveFile: RiveFile,
  preferred = ARTBOARD,
): ResolvedArtboard {
  const names = listArtboardNames(riveFile);
  if (!names.length) {
    throw new Error(`В ${RIVE_FILE} нет artboards.`);
  }

  if (artboardExists(riveFile, preferred)) {
    return { name: preferred, match: 'exact' };
  }

  const preferredKey = compactArtboardKey(preferred);
  const normalizedMatch = names.find(
    (candidate) => compactArtboardKey(candidate) === preferredKey,
  );
  if (normalizedMatch) {
    return { name: normalizedMatch, match: 'normalized' };
  }

  const fuzzyMatch = names.find((candidate) =>
    compactArtboardKey(candidate).includes(preferredKey),
  );
  if (fuzzyMatch) {
    return { name: fuzzyMatch, match: 'fuzzy' };
  }

  const listed = names.map((n) => `«${n}»`).join(', ');
  throw new Error(
    `В ${RIVE_FILE} нет artboard «${preferred}». В экспорте: ${listed}.`,
  );
}

export function formatArtboardResolveHint(
  resolved: ResolvedArtboard,
  preferred = ARTBOARD,
): string | null {
  if (resolved.match === 'exact') return null;
  return `artboard «${preferred}» найден как «${resolved.name}» (${resolved.match})`;
}
