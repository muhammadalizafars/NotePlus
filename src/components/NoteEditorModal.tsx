import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  NOTE_SWATCH_COLORS,
  Radius,
  Spacing,
  withAlpha,
  type ZenTheme,
} from '../theme/tokens';
import {
  NOTE_COLOR_LABELS,
  NOTE_COLOR_ORDER,
  type Note,
  type NoteColorKey,
} from '../types/models';
import { formatNoteTimestamp } from '../utils/dateFormatter';

interface NoteEditorModalProps {
  visible: boolean;
  theme: ZenTheme;
  initialNote: Note | null;
  categories: string[];
  onAddCategory: (name: string) => { ok: boolean; error?: string };
  onSaveNew: (input: {
    title: string;
    content: string;
    category: string;
    color: NoteColorKey;
    isPinned: boolean;
  }) => Note;
  onUpdate: (updated: Note) => void;
  onDelete: (id: string) => void;
  onStartPomodoro: (note: Note) => void;
  onClose: () => void;
}

export function NoteEditorModal({
  visible,
  theme,
  initialNote,
  categories,
  onAddCategory,
  onSaveNew,
  onUpdate,
  onDelete,
  onStartPomodoro,
  onClose,
}: NoteEditorModalProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [color, setColor] = useState<NoteColorKey>('netral');
  const [isPinned, setIsPinned] = useState(false);
  const [styleSheetOpen, setStyleSheetOpen] = useState(false);
  const [newFilterName, setNewFilterName] = useState('');
  const [newFilterError, setNewFilterError] = useState<string | null>(null);
  const [showNewFilterInput, setShowNewFilterInput] = useState(false);

  useEffect(() => {
    if (visible) {
      setTitle(initialNote?.title ?? '');
      setContent(initialNote?.content ?? '');
      setCategory(initialNote?.category ?? '');
      setColor(initialNote?.color ?? 'netral');
      setIsPinned(initialNote?.isPinned ?? false);
      setStyleSheetOpen(false);
      setShowNewFilterInput(false);
      setNewFilterName('');
      setNewFilterError(null);
    }
  }, [initialNote, visible]);

  const persistIfNeeded = (): Note | null => {
    const hasContent = title.trim().length > 0 || content.trim().length > 0;
    if (!initialNote) {
      if (!hasContent) return null;
      return onSaveNew({ title, content, category, color, isPinned });
    }

    const changed =
      initialNote.title !== title.trim() ||
      initialNote.content !== content.trimEnd() ||
      initialNote.category !== category ||
      initialNote.color !== color ||
      initialNote.isPinned !== isPinned;

    if (!changed) return initialNote;
    const updated: Note = {
      ...initialNote,
      title,
      content,
      category,
      color,
      isPinned,
      updatedAt: new Date().toISOString(),
    };
    onUpdate(updated);
    return updated;
  };

  const handleClose = () => {
    persistIfNeeded();
    onClose();
  };

  const handleStartPomodoro = () => {
    const saved = persistIfNeeded();
    if (!saved) return;
    onClose();
    onStartPomodoro(saved);
  };

  const handleDelete = () => {
    if (!initialNote) return;
    onDelete(initialNote.id);
    onClose();
  };

  const handleAddInlineFilter = () => {
    const res = onAddCategory(newFilterName);
    if (!res.ok) {
      setNewFilterError(res.error ?? 'Gagal menambah filter');
      return;
    }
    setCategory(newFilterName.trim());
    setNewFilterName('');
    setNewFilterError(null);
    setShowNewFilterInput(false);
  };

  const wordCount = (() => {
    const combined = `${title} ${content}`.trim();
    if (!combined) return 0;
    return combined.split(/\s+/).length;
  })();

  const bgColor = theme.noteSurfaces[color];
  const timestamp = initialNote?.updatedAt ?? new Date().toISOString();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={handleClose}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
        <View style={styles.appBar}>
          <Pressable
            onPress={handleClose}
            accessibilityLabel="Kembali"
            style={styles.iconBtn}
          >
            <MaterialIcons name="arrow-back" size={23} color={theme.text} />
          </Pressable>
          <View style={styles.appBarSpacer} />
          <Pressable
            onPress={() => setIsPinned((p) => !p)}
            accessibilityLabel={isPinned ? 'Lepas sematan' : 'Sematkan catatan'}
            style={styles.iconBtn}
          >
            <MaterialIcons
              name={isPinned ? 'push-pin' : 'push-pin'}
              size={21}
              color={isPinned ? theme.primary : theme.muted}
            />
          </Pressable>
          <Pressable
            onPress={handleStartPomodoro}
            accessibilityLabel="Fokus dengan Pomodoro"
            style={styles.iconBtn}
          >
            <MaterialIcons name="timer" size={22} color={theme.text} />
          </Pressable>
          {initialNote ? (
            <Pressable
              onPress={handleDelete}
              accessibilityLabel="Hapus catatan"
              style={styles.iconBtn}
            >
              <MaterialIcons
                name="delete-outline"
                size={22}
                color={theme.danger}
              />
            </Pressable>
          ) : null}
          <Pressable
            onPress={handleClose}
            accessibilityLabel="Simpan catatan"
            style={styles.iconBtn}
          >
            <MaterialIcons name="check" size={24} color={theme.primary} />
          </Pressable>
        </View>

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.editorContent}
            keyboardShouldPersistTaps="handled"
          >
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Judul catatan"
              placeholderTextColor={theme.muted}
              multiline
              style={[styles.titleInput, { color: theme.text }]}
            />
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Mulai tulis catatan Anda di sini..."
              placeholderTextColor={theme.muted}
              multiline
              textAlignVertical="top"
              style={[styles.bodyInput, { color: theme.text }]}
            />
          </ScrollView>

          <View
            style={[
              styles.bottomBar,
              { borderTopColor: withAlpha(theme.border, 0.85) },
            ]}
          >
            <Pressable
              onPress={() => setStyleSheetOpen(true)}
              style={[
                styles.filterChip,
                { borderColor: theme.border, backgroundColor: theme.card },
              ]}
            >
              <MaterialIcons
                name="label-outline"
                size={15}
                color={theme.muted}
              />
              <Text
                numberOfLines={1}
                style={[styles.filterChipText, { color: theme.text }]}
              >
                {category || 'Tambah filter'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setStyleSheetOpen(true)}
              accessibilityLabel="Atur warna catatan"
              style={[
                styles.colorDot,
                {
                  backgroundColor: NOTE_SWATCH_COLORS[color],
                  borderColor: withAlpha(theme.muted, 0.4),
                },
              ]}
            />

            <Text
              numberOfLines={1}
              style={[styles.metaText, { color: theme.muted }]}
            >
              {wordCount} kata · {content.length} kar ·{' '}
              {formatNoteTimestamp(timestamp)}
            </Text>
          </View>
        </KeyboardAvoidingView>

        {/* Sub-sheet: Atur Catatan (Filter & Warna Latar) */}
        <Modal
          visible={styleSheetOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setStyleSheetOpen(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[styles.sheetBackdrop, { backgroundColor: theme.overlay }]}
          >
            <Pressable
              style={styles.sheetDismiss}
              onPress={() => setStyleSheetOpen(false)}
            />
            <View
              style={[
                styles.styleSheet,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <View style={[styles.handle, { backgroundColor: theme.border }]} />
              <Text style={[styles.sheetTitle, { color: theme.text }]}>
                Atur Catatan
              </Text>

              <Text style={[styles.groupLabel, { color: theme.text }]}>
                Filter
              </Text>
              <View style={styles.wrapRow}>
                <Pressable
                  onPress={() => setCategory('')}
                  style={[
                    styles.choiceChip,
                    {
                      borderColor:
                        category === '' ? theme.primary : theme.border,
                      backgroundColor:
                        category === ''
                          ? withAlpha(theme.primary, theme.isDark ? 0.2 : 0.12)
                          : 'transparent',
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.choiceLabel,
                      { color: category === '' ? theme.primary : theme.text },
                    ]}
                  >
                    Tanpa filter
                  </Text>
                </Pressable>
                {categories.map((cat) => {
                  const selected =
                    category.toLowerCase() === cat.toLowerCase();
                  return (
                    <Pressable
                      key={cat}
                      onPress={() => setCategory(cat)}
                      style={[
                        styles.choiceChip,
                        {
                          borderColor: selected ? theme.primary : theme.border,
                          backgroundColor: selected
                            ? withAlpha(theme.primary, theme.isDark ? 0.2 : 0.12)
                            : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.choiceLabel,
                          { color: selected ? theme.primary : theme.text },
                        ]}
                      >
                        {cat}
                      </Text>
                    </Pressable>
                  );
                })}
                <Pressable
                  onPress={() => setShowNewFilterInput((v) => !v)}
                  style={[
                    styles.choiceChip,
                    { borderColor: theme.border, flexDirection: 'row', gap: 4 },
                  ]}
                >
                  <MaterialIcons name="add" size={16} color={theme.text} />
                  <Text style={[styles.choiceLabel, { color: theme.text }]}>
                    Filter Baru
                  </Text>
                </Pressable>
              </View>

              {showNewFilterInput ? (
                <View style={styles.inlineAddWrap}>
                  <View style={styles.inlineAddRow}>
                    <TextInput
                      value={newFilterName}
                      onChangeText={(t) => {
                        setNewFilterName(t);
                        if (newFilterError) setNewFilterError(null);
                      }}
                      autoFocus
                      onSubmitEditing={handleAddInlineFilter}
                      placeholder="Mis. Kuliah, Proyek"
                      placeholderTextColor={theme.muted}
                      style={[
                        styles.inlineInput,
                        {
                          backgroundColor: theme.container,
                          color: theme.text,
                        },
                      ]}
                    />
                    <Pressable
                      onPress={handleAddInlineFilter}
                      style={[
                        styles.inlineAddBtn,
                        { backgroundColor: theme.primary },
                      ]}
                    >
                      <Text style={styles.inlineAddBtnText}>Tambah</Text>
                    </Pressable>
                  </View>
                  {newFilterError ? (
                    <Text style={[styles.errorText, { color: theme.danger }]}>
                      {newFilterError}
                    </Text>
                  ) : null}
                </View>
              ) : null}

              <Text
                style={[
                  styles.groupLabel,
                  { color: theme.text, marginTop: Spacing.s16 },
                ]}
              >
                Warna Latar
              </Text>
              <View style={styles.swatchesRow}>
                {NOTE_COLOR_ORDER.map((c) => {
                  const selected = color === c;
                  return (
                    <Pressable
                      key={c}
                      onPress={() => setColor(c)}
                      accessibilityLabel={NOTE_COLOR_LABELS[c]}
                      style={[
                        styles.swatch,
                        {
                          backgroundColor: NOTE_SWATCH_COLORS[c],
                          borderColor: selected
                            ? theme.primary
                            : withAlpha(theme.muted, 0.35),
                          borderWidth: selected ? 2.5 : 1,
                        },
                      ]}
                    >
                      {selected ? (
                        <MaterialIcons
                          name="check"
                          size={18}
                          color={c === 'netral' ? '#1A1918' : '#FFFFFF'}
                        />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1 },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.s8,
    paddingVertical: Spacing.s4,
  },
  appBarSpacer: { flex: 1 },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editorContent: {
    paddingHorizontal: Spacing.s24,
    paddingTop: Spacing.s8,
    paddingBottom: Spacing.s32,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginBottom: Spacing.s12,
  },
  bodyInput: {
    fontSize: 16,
    lineHeight: 26,
    minHeight: 280,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingHorizontal: Spacing.s16,
    paddingVertical: Spacing.s8,
    gap: Spacing.s8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    maxWidth: 140,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  colorDot: {
    width: 26,
    height: 26,
    borderRadius: 999,
    borderWidth: 1,
  },
  metaText: {
    flex: 1,
    fontSize: 11,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  sheetBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetDismiss: {
    flex: 1,
  },
  styleSheet: {
    borderTopLeftRadius: Radius.r24,
    borderTopRightRadius: Radius.r24,
    borderTopWidth: 1,
    paddingHorizontal: Spacing.s20,
    paddingTop: Spacing.s8,
    paddingBottom: Spacing.s24,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 999,
    alignSelf: 'center',
    marginBottom: Spacing.s12,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: Spacing.s12,
  },
  groupLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: Spacing.s8,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s8,
  },
  choiceChip: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  inlineAddWrap: {
    marginTop: Spacing.s12,
  },
  inlineAddRow: {
    flexDirection: 'row',
    gap: Spacing.s8,
  },
  inlineInput: {
    flex: 1,
    height: 42,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.s16,
    fontSize: 14,
  },
  inlineAddBtn: {
    height: 42,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.s16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineAddBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    paddingLeft: Spacing.s12,
  },
  swatchesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s12,
  },
  swatch: {
    width: 38,
    height: 38,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
