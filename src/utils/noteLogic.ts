import type { Note } from '../types/models';

export function compareNotes(a: Note, b: Note): number {
  if (a.isPinned !== b.isPinned) {
    return a.isPinned ? -1 : 1;
  }
  return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
}

export function filterAndSortNotes(
  notes: Note[],
  options: {
    searchQuery: string;
    selectedCategory: string | null;
    pinnedOnly: boolean;
  },
): Note[] {
  const query = options.searchQuery.trim().toLowerCase();
  const selectedLower = options.selectedCategory?.trim().toLowerCase() ?? null;

  return notes
    .filter((note) => {
      if (options.pinnedOnly && !note.isPinned) return false;
      if (
        selectedLower !== null &&
        note.category.trim().toLowerCase() !== selectedLower
      ) {
        return false;
      }
      if (!query) return true;
      return (
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query) ||
        note.category.toLowerCase().includes(query)
      );
    })
    .sort(compareNotes);
}

export function addCustomCategory(
  categories: string[],
  rawName: string,
): { ok: boolean; categories: string[]; error?: string } {
  const trimmed = rawName.trim();
  if (!trimmed) {
    return { ok: false, categories, error: 'Nama filter tidak boleh kosong' };
  }
  const exists = categories.some(
    (c) => c.toLowerCase() === trimmed.toLowerCase(),
  );
  if (exists) {
    return { ok: false, categories, error: `Filter "${trimmed}" sudah ada` };
  }
  return { ok: true, categories: [...categories, trimmed] };
}

export function renameCustomCategory(
  categories: string[],
  notes: Note[],
  selectedCategory: string | null,
  oldName: string,
  rawNewName: string,
): {
  ok: boolean;
  categories: string[];
  notes: Note[];
  selectedCategory: string | null;
  error?: string;
} {
  const newName = rawNewName.trim();
  if (!newName) {
    return {
      ok: false,
      categories,
      notes,
      selectedCategory,
      error: 'Nama filter tidak boleh kosong',
    };
  }

  const oldLower = oldName.trim().toLowerCase();
  const index = categories.findIndex((c) => c.toLowerCase() === oldLower);
  if (index === -1) {
    return {
      ok: false,
      categories,
      notes,
      selectedCategory,
      error: 'Filter tidak ditemukan',
    };
  }

  const newLower = newName.toLowerCase();
  const conflict = categories.some(
    (c, idx) => idx !== index && c.toLowerCase() === newLower,
  );
  if (conflict) {
    return {
      ok: false,
      categories,
      notes,
      selectedCategory,
      error: `Filter "${newName}" sudah ada`,
    };
  }

  const nextCategories = categories.map((c, idx) =>
    idx === index ? newName : c,
  );
  const nextNotes = notes.map((note) =>
    note.category.toLowerCase() === oldLower
      ? { ...note, category: newName }
      : note,
  );
  const nextSelected =
    selectedCategory?.toLowerCase() === oldLower ? newName : selectedCategory;

  return {
    ok: true,
    categories: nextCategories,
    notes: nextNotes,
    selectedCategory: nextSelected,
  };
}

export function deleteCustomCategory(
  categories: string[],
  notes: Note[],
  selectedCategory: string | null,
  name: string,
): {
  categories: string[];
  notes: Note[];
  selectedCategory: string | null;
} {
  const targetLower = name.trim().toLowerCase();
  const nextCategories = categories.filter(
    (c) => c.toLowerCase() !== targetLower,
  );
  const nextNotes = notes.map((note) =>
    note.category.toLowerCase() === targetLower
      ? { ...note, category: '' }
      : note,
  );
  const nextSelected =
    selectedCategory?.toLowerCase() === targetLower ? null : selectedCategory;

  return {
    categories: nextCategories,
    notes: nextNotes,
    selectedCategory: nextSelected,
  };
}

export function createStarterNotes(nowInput?: Date): {
  categories: string[];
  notes: Note[];
} {
  const now = nowInput ?? new Date();
  const fiveMinAgo = new Date(now.getTime() - 5 * 60_000).toISOString();
  const fifteenMinAgo = new Date(now.getTime() - 15 * 60_000).toISOString();

  return {
    categories: ['Umum', 'Kerja'],
    notes: [
      {
        id: 'starter_welcome',
        title: 'Selamat datang di Note+',
        content:
          'Gabungkan catatan rapi dan sesi Pomodoro agar pekerjaan terasa lebih terarah.\n\nTips:\n• Tekan ikon Pomodoro di dalam catatan untuk langsung fokus.\n• Sematkan catatan penting agar selalu di atas.\n• Tambah atau ubah filter sesuka hati lewat tombol + Filter.',
        category: 'Umum',
        color: 'kuning',
        isPinned: true,
        createdAt: fiveMinAgo,
        updatedAt: fiveMinAgo,
      },
      {
        id: 'starter_plan',
        title: 'Rencana Fokus Hari Ini',
        content:
          '1. Selesaikan tugas prioritas utama (2 sesi fokus)\n2. Rapikan catatan rapat singkat\n3. Istirahat sejenak setiap 4 sesi',
        category: 'Kerja',
        color: 'biru',
        isPinned: false,
        createdAt: fifteenMinAgo,
        updatedAt: fifteenMinAgo,
      },
    ],
  };
}
