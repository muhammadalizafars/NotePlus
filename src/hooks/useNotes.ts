import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  asyncStorageAdapter,
  type StorageAdapter,
} from '../services/storage';
import type { Note, NoteColorKey, NotesPayload } from '../types/models';
import {
  addCustomCategory,
  compareNotes,
  createStarterNotes,
  deleteCustomCategory,
  filterAndSortNotes,
  renameCustomCategory,
} from '../utils/noteLogic';

const STORAGE_KEY = 'notes_v1';

export function useNotes(storage: StorageAdapter = asyncStorageAdapter) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategoryState] = useState<string | null>(
    null,
  );
  const [pinnedOnly, setPinnedOnlyState] = useState(false);
  const [isGridView, setIsGridView] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);

  const notesRef = useRef<Note[]>([]);
  const categoriesRef = useRef<string[]>([]);

  useEffect(() => {
    notesRef.current = notes;
  }, [notes]);

  useEffect(() => {
    categoriesRef.current = categories;
  }, [categories]);

  const persist = useCallback(
    async (nextCategories: string[], nextNotes: Note[]) => {
      const payload: NotesPayload = {
        initialized: true,
        categories: nextCategories,
        notes: nextNotes,
      };
      await storage.write(STORAGE_KEY, JSON.stringify(payload));
    },
    [storage],
  );

  useEffect(() => {
    let active = true;
    (async () => {
      const raw = await storage.read(STORAGE_KEY);
      if (!active) return;

      if (!raw) {
        const starter = createStarterNotes();
        setCategories(starter.categories);
        setNotes(starter.notes);
        categoriesRef.current = starter.categories;
        notesRef.current = starter.notes;
        await persist(starter.categories, starter.notes);
        if (active) setIsLoaded(true);
        return;
      }

      try {
        const parsed = JSON.parse(raw) as Partial<NotesPayload>;
        const loadedNotes = Array.isArray(parsed.notes) ? parsed.notes : [];
        let loadedCategories: string[] = [];
        if (Array.isArray(parsed.categories)) {
          const seen = new Set<string>();
          for (const item of parsed.categories) {
            if (typeof item === 'string') {
              const trimmed = item.trim();
              if (trimmed && !seen.has(trimmed.toLowerCase())) {
                seen.add(trimmed.toLowerCase());
                loadedCategories.push(trimmed);
              }
            }
          }
        } else {
          const seen = new Set<string>();
          for (const note of loadedNotes) {
            const trimmed = (note.category ?? '').trim();
            if (trimmed && !seen.has(trimmed.toLowerCase())) {
              seen.add(trimmed.toLowerCase());
              loadedCategories.push(trimmed);
            }
          }
        }
        setNotes(loadedNotes);
        setCategories(loadedCategories);
        notesRef.current = loadedNotes;
        categoriesRef.current = loadedCategories;
      } catch {
        const starter = createStarterNotes();
        setCategories(starter.categories);
        setNotes(starter.notes);
      }
      if (active) setIsLoaded(true);
    })();

    return () => {
      active = false;
    };
  }, [persist, storage]);

  const allNotes = useMemo(
    () => [...notes].sort(compareNotes),
    [notes],
  );

  const filteredNotes = useMemo(
    () =>
      filterAndSortNotes(notes, {
        searchQuery,
        selectedCategory,
        pinnedOnly,
      }),
    [notes, searchQuery, selectedCategory, pinnedOnly],
  );

  const getById = useCallback(
    (id: string | null) => {
      if (!id) return null;
      return notes.find((n) => n.id === id) ?? null;
    },
    [notes],
  );

  const countNotesInCategory = useCallback(
    (category: string) => {
      const target = category.trim().toLowerCase();
      return notes.filter((n) => n.category.trim().toLowerCase() === target)
        .length;
    },
    [notes],
  );

  const ensureCategoryInList = useCallback(
    (current: string[], rawCategory: string): string[] => {
      const trimmed = rawCategory.trim();
      if (!trimmed) return current;
      const res = addCustomCategory(current, trimmed);
      return res.ok ? res.categories : current;
    },
    [],
  );

  const addNote = useCallback(
    (input: {
      title: string;
      content: string;
      category?: string;
      color?: NoteColorKey;
      isPinned?: boolean;
    }): Note => {
      const nowIso = new Date().toISOString();
      const trimmedCategory = (input.category ?? '').trim();
      const note: Note = {
        id: `note_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        title: input.title.trim(),
        content: input.content.trimEnd(),
        category: trimmedCategory,
        color: input.color ?? 'netral',
        isPinned: Boolean(input.isPinned),
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      const nextNotes = [...notesRef.current, note];
      const nextCategories = ensureCategoryInList(
        categoriesRef.current,
        trimmedCategory,
      );
      notesRef.current = nextNotes;
      categoriesRef.current = nextCategories;
      setNotes(nextNotes);
      setCategories(nextCategories);
      void persist(nextCategories, nextNotes);
      return note;
    },
    [ensureCategoryInList, persist],
  );

  const updateNote = useCallback(
    (updated: Note) => {
      const trimmedCategory = updated.category.trim();
      const nextNotes = notesRef.current.map((n) =>
        n.id === updated.id
          ? {
              ...updated,
              title: updated.title.trim(),
              content: updated.content.trimEnd(),
              category: trimmedCategory,
              updatedAt: new Date().toISOString(),
            }
          : n,
      );
      const nextCategories = ensureCategoryInList(
        categoriesRef.current,
        trimmedCategory,
      );
      notesRef.current = nextNotes;
      categoriesRef.current = nextCategories;
      setNotes(nextNotes);
      setCategories(nextCategories);
      void persist(nextCategories, nextNotes);
    },
    [ensureCategoryInList, persist],
  );

  const deleteNote = useCallback(
    (id: string): Note | null => {
      const existing = notesRef.current.find((n) => n.id === id) ?? null;
      if (!existing) return null;
      const nextNotes = notesRef.current.filter((n) => n.id !== id);
      notesRef.current = nextNotes;
      setNotes(nextNotes);
      void persist(categoriesRef.current, nextNotes);
      return existing;
    },
    [persist],
  );

  const restoreNote = useCallback(
    (note: Note) => {
      if (notesRef.current.some((n) => n.id === note.id)) return;
      const nextNotes = [...notesRef.current, note];
      notesRef.current = nextNotes;
      setNotes(nextNotes);
      void persist(categoriesRef.current, nextNotes);
    },
    [persist],
  );

  const togglePin = useCallback(
    (id: string) => {
      const nextNotes = notesRef.current.map((n) =>
        n.id === id ? { ...n, isPinned: !n.isPinned } : n,
      );
      notesRef.current = nextNotes;
      setNotes(nextNotes);
      void persist(categoriesRef.current, nextNotes);
    },
    [persist],
  );

  const addCategory = useCallback(
    (rawName: string): { ok: boolean; error?: string } => {
      const res = addCustomCategory(categoriesRef.current, rawName);
      if (!res.ok) return { ok: false, error: res.error };
      categoriesRef.current = res.categories;
      setCategories(res.categories);
      void persist(res.categories, notesRef.current);
      return { ok: true };
    },
    [persist],
  );

  const renameCategory = useCallback(
    (oldName: string, rawNewName: string): { ok: boolean; error?: string } => {
      const res = renameCustomCategory(
        categoriesRef.current,
        notesRef.current,
        selectedCategory,
        oldName,
        rawNewName,
      );
      if (!res.ok) return { ok: false, error: res.error };
      categoriesRef.current = res.categories;
      notesRef.current = res.notes;
      setCategories(res.categories);
      setNotes(res.notes);
      setSelectedCategoryState(res.selectedCategory);
      void persist(res.categories, res.notes);
      return { ok: true };
    },
    [persist, selectedCategory],
  );

  const deleteCategory = useCallback(
    (name: string) => {
      const res = deleteCustomCategory(
        categoriesRef.current,
        notesRef.current,
        selectedCategory,
        name,
      );
      categoriesRef.current = res.categories;
      notesRef.current = res.notes;
      setCategories(res.categories);
      setNotes(res.notes);
      setSelectedCategoryState(res.selectedCategory);
      void persist(res.categories, res.notes);
    },
    [persist, selectedCategory],
  );

  const setSelectedCategory = useCallback((category: string | null) => {
    setSelectedCategoryState(category);
    setPinnedOnlyState(false);
  }, []);

  const setPinnedOnly = useCallback((value: boolean) => {
    setPinnedOnlyState(value);
    if (value) setSelectedCategoryState(null);
  }, []);

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategoryState(null);
    setPinnedOnlyState(false);
  }, []);

  const toggleLayoutMode = useCallback(() => {
    setIsGridView((prev) => !prev);
  }, []);

  return {
    isLoaded,
    notes,
    allNotes,
    filteredNotes,
    categories,
    searchQuery,
    selectedCategory,
    pinnedOnly,
    isGridView,
    getById,
    countNotesInCategory,
    setSearchQuery,
    setSelectedCategory,
    setPinnedOnly,
    clearFilters,
    toggleLayoutMode,
    addNote,
    updateNote,
    deleteNote,
    restoreNote,
    togglePin,
    addCategory,
    renameCategory,
    deleteCategory,
  };
}
