export type NoteCoverId = 'sunrise' | 'horizon' | 'emerald' | 'dusk' | 'sand' | 'obsidian';

export type NoteAppearance = {
  icon?: string;
  cover?: NoteCoverId;
};

export const NOTE_COVERS: Array<{ id: NoteCoverId; label: string; className: string }> = [
  {
    id: 'sunrise',
    label: 'Morrow Sunrise',
    className: 'bg-gradient-to-r from-sky-600 via-teal-500 to-amber-400',
  },
  {
    id: 'horizon',
    label: 'Ocean Horizon',
    className: 'bg-gradient-to-r from-slate-900 via-sky-800 to-sky-500',
  },
  {
    id: 'emerald',
    label: 'Forest Canopy',
    className: 'bg-gradient-to-r from-emerald-800 via-teal-600 to-emerald-400',
  },
  {
    id: 'dusk',
    label: 'Evening Dusk',
    className: 'bg-gradient-to-r from-slate-900 via-indigo-950 to-amber-700/80',
  },
  {
    id: 'sand',
    label: 'Warm Paper',
    className: 'bg-gradient-to-r from-stone-200 via-amber-100 to-sky-100 dark:from-stone-800 dark:via-stone-700 dark:to-slate-800',
  },
  {
    id: 'obsidian',
    label: 'Quiet Obsidian',
    className: 'bg-gradient-to-br from-[#111318] via-[#1d2330] to-[#0c121e]',
  },
];

export const NOTE_ICONS = [
  '📝',
  '🚀',
  '💡',
  '📐',
  '📚',
  '🎯',
  '🌱',
  '⚡',
  '🧭',
  '🛠️',
  '📅',
  '🏃',
  '🧠',
  '🏠',
  '💼',
  '✨',
];

const STORAGE_KEY = 'second-brain:note-appearance:v1';

function readAll(): Record<string, NoteAppearance> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, NoteAppearance>) : {};
  } catch {
    return {};
  }
}

export function getNoteAppearance(noteId: string | null | undefined): NoteAppearance {
  if (!noteId) return {};
  return readAll()[noteId] ?? {};
}

export function setNoteAppearance(noteId: string, next: NoteAppearance): void {
  if (!noteId || typeof window === 'undefined') return;
  try {
    const map = readAll();
    if (!next.icon && !next.cover) {
      delete map[noteId];
    } else {
      map[noteId] = next;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore localStorage quota errors
  }
}
