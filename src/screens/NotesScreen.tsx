import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ManageCategoriesModal } from '../components/ManageCategoriesModal';
import { Radius, Spacing, withAlpha, type ZenTheme } from '../theme/tokens';
import type { Note } from '../types/models';
import { formatNoteTimestamp } from '../utils/dateFormatter';

interface NotesScreenProps {
  theme: ZenTheme;
  notes: Note[];
  categories: string[];
  searchQuery: string;
  selectedCategory: string | null;
  pinnedOnly: boolean;
  isGridView: boolean;
  linkedNoteId: string | null;
  countNotesInCategory: (cat: string) => number;
  onChangeSearch: (q: string) => void;
  onSelectCategory: (cat: string | null) => void;
  onSetPinnedOnly: (val: boolean) => void;
  onClearFilters: () => void;
  onAddCategory: (name: string) => { ok: boolean; error?: string };
  onRenameCategory: (
    oldName: string,
    newName: string,
  ) => { ok: boolean; error?: string };
  onDeleteCategory: (name: string) => void;
  onOpenNote: (note: Note) => void;
  onNewNote: () => void;
  onTogglePin: (id: string) => void;
  onStartPomodoro: (note: Note) => void;
  onDeleteNote: (note: Note) => void;
}

export function NotesScreen({
  theme,
  notes,
  categories,
  searchQuery,
  selectedCategory,
  pinnedOnly,
  isGridView,
  linkedNoteId,
  countNotesInCategory,
  onChangeSearch,
  onSelectCategory,
  onSetPinnedOnly,
  onClearFilters,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onOpenNote,
  onNewNote,
  onTogglePin,
  onStartPomodoro,
  onDeleteNote,
}: NotesScreenProps) {
  const [manageOpen, setManageOpen] = useState(false);
  const [menuNote, setMenuNote] = useState<Note | null>(null);

  const hasFilter =
    searchQuery.trim().length > 0 || selectedCategory !== null || pinnedOnly;

  return (
    <View style={styles.flex}>
      <View style={styles.searchWrap}>
        <View style={[styles.searchBox, { backgroundColor: theme.container }]}>
          <MaterialIcons name="search" size={20} color={theme.muted} />
          <TextInput
            value={searchQuery}
            onChangeText={onChangeSearch}
            placeholder="Cari catatan..."
            placeholderTextColor={theme.muted}
            returnKeyType="search"
            style={[styles.searchInput, { color: theme.text }]}
          />
          {searchQuery.length > 0 ? (
            <Pressable
              onPress={() => onChangeSearch('')}
              accessibilityLabel="Hapus pencarian"
              style={styles.clearBtn}
            >
              <MaterialIcons name="close" size={18} color={theme.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.filterBarWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterBarContent}
        >
          <FilterPill
            theme={theme}
            label="Semua"
            selected={selectedCategory === null && !pinnedOnly}
            onPress={() => onSelectCategory(null)}
          />
          <FilterPill
            theme={theme}
            label="Disematkan"
            selected={pinnedOnly}
            onPress={() => onSetPinnedOnly(!pinnedOnly)}
          />
          {categories.map((cat) => (
            <FilterPill
              key={cat}
              theme={theme}
              label={cat}
              selected={selectedCategory === cat}
              onPress={() =>
                onSelectCategory(selectedCategory === cat ? null : cat)
              }
            />
          ))}
          <Pressable
            onPress={() => setManageOpen(true)}
            accessibilityLabel="Kelola filter"
            style={[
              styles.manageChip,
              { borderColor: theme.border, backgroundColor: 'transparent' },
            ]}
          >
            <MaterialIcons name="add" size={15} color={theme.text} />
            <Text style={[styles.manageChipText, { color: theme.text }]}>
              Filter
            </Text>
          </Pressable>
        </ScrollView>
      </View>

      {notes.length === 0 ? (
        <View style={styles.emptyWrap}>
          <MaterialIcons
            name={hasFilter ? 'search-off' : 'note-add'}
            size={48}
            color={withAlpha(theme.muted, 0.55)}
          />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            {hasFilter ? 'Catatan tidak ditemukan' : 'Belum ada catatan'}
          </Text>
          <Text style={[styles.emptySub, { color: theme.muted }]}>
            {hasFilter
              ? 'Coba kata kunci atau filter lain.'
              : 'Tekan Catatan Baru untuk mulai menulis ide atau tugas.'}
          </Text>
          {hasFilter ? (
            <Pressable
              onPress={onClearFilters}
              style={[
                styles.emptyBtn,
                { backgroundColor: theme.container },
              ]}
            >
              <Text style={[styles.emptyBtnText, { color: theme.text }]}>
                Reset Filter
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        <FlatList
          key={isGridView ? 'grid' : 'list'}
          data={notes}
          numColumns={isGridView ? 2 : 1}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={isGridView ? styles.gridRow : undefined}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const isLinked = item.id === linkedNoteId;
            return (
              <Pressable
                onPress={() => onOpenNote(item)}
                style={[
                  styles.noteCard,
                  isGridView && styles.noteCardGrid,
                  {
                    backgroundColor: theme.noteSurfaces[item.color],
                    borderColor: isLinked ? theme.primary : theme.border,
                    borderWidth: isLinked ? 1.5 : 1,
                  },
                ]}
              >
                <View style={styles.cardHeader}>
                  {item.isPinned ? (
                    <MaterialIcons
                      name="push-pin"
                      size={14}
                      color={theme.primary}
                      style={styles.pinIcon}
                    />
                  ) : null}
                  <Text
                    numberOfLines={2}
                    style={[
                      styles.cardTitle,
                      { color: item.title ? theme.text : theme.muted },
                    ]}
                  >
                    {item.title || 'Tanpa judul'}
                  </Text>
                  <Pressable
                    onPress={() => setMenuNote(item)}
                    accessibilityLabel="Opsi catatan"
                    style={styles.menuBtn}
                  >
                    <MaterialIcons
                      name="more-vert"
                      size={18}
                      color={theme.muted}
                    />
                  </Pressable>
                </View>

                <Text
                  numberOfLines={isGridView ? 4 : 3}
                  style={[styles.cardBody, { color: theme.muted }]}
                >
                  {item.content || 'Tidak ada isi catatan'}
                </Text>

                <View style={styles.cardFooter}>
                  {item.category ? (
                    <View
                      style={[
                        styles.catBadge,
                        {
                          backgroundColor: withAlpha(
                            theme.text,
                            theme.isDark ? 0.1 : 0.06,
                          ),
                        },
                      ]}
                    >
                      <Text
                        numberOfLines={1}
                        style={[styles.catBadgeText, { color: theme.text }]}
                      >
                        {item.category}
                      </Text>
                    </View>
                  ) : null}
                  <Text
                    numberOfLines={1}
                    style={[styles.timeLabel, { color: theme.muted }]}
                  >
                    {formatNoteTimestamp(item.updatedAt)}
                  </Text>
                </View>
              </Pressable>
            );
          }}
        />
      )}

      {/* Floating Catatan Baru button */}
      <Pressable
        onPress={onNewNote}
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: theme.primary, opacity: pressed ? 0.88 : 1 },
        ]}
      >
        <MaterialIcons name="add" size={22} color="#FFFFFF" />
        <Text style={styles.fabLabel}>Catatan Baru</Text>
      </Pressable>

      {/* Action sheet untuk opsi catatan */}
      <Modal
        visible={menuNote !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuNote(null)}
      >
        <View style={[styles.menuBackdrop, { backgroundColor: theme.overlay }]}>
          <Pressable
            style={styles.menuDismiss}
            onPress={() => setMenuNote(null)}
          />
          {menuNote ? (
            <View
              style={[
                styles.menuSheet,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[styles.menuTitle, { color: theme.text }]}
              >
                {menuNote.title || 'Tanpa judul'}
              </Text>
              <Pressable
                onPress={() => {
                  onTogglePin(menuNote.id);
                  setMenuNote(null);
                }}
                style={styles.menuItem}
              >
                <MaterialIcons name="push-pin" size={20} color={theme.text} />
                <Text style={[styles.menuItemText, { color: theme.text }]}>
                  {menuNote.isPinned ? 'Lepas sematan' : 'Sematkan'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  const target = menuNote;
                  setMenuNote(null);
                  onStartPomodoro(target);
                }}
                style={styles.menuItem}
              >
                <MaterialIcons name="timer" size={20} color={theme.text} />
                <Text style={[styles.menuItemText, { color: theme.text }]}>
                  Fokus Pomodoro
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  const target = menuNote;
                  setMenuNote(null);
                  onDeleteNote(target);
                }}
                style={styles.menuItem}
              >
                <MaterialIcons
                  name="delete-outline"
                  size={20}
                  color={theme.danger}
                />
                <Text style={[styles.menuItemText, { color: theme.danger }]}>
                  Hapus
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </Modal>

      <ManageCategoriesModal
        visible={manageOpen}
        theme={theme}
        categories={categories}
        countNotesInCategory={countNotesInCategory}
        onAdd={onAddCategory}
        onRename={onRenameCategory}
        onDelete={onDeleteCategory}
        onClose={() => setManageOpen(false)}
      />
    </View>
  );
}

function FilterPill({
  theme,
  label,
  selected,
  onPress,
}: {
  theme: ZenTheme;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.filterPill,
        {
          borderColor: selected ? theme.primary : theme.border,
          backgroundColor: selected
            ? withAlpha(theme.primary, theme.isDark ? 0.2 : 0.12)
            : 'transparent',
        },
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.filterPillText,
          {
            color: selected ? theme.primary : theme.muted,
            fontWeight: selected ? '600' : '500',
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  searchWrap: {
    paddingHorizontal: Spacing.s16,
    paddingTop: Spacing.s4,
    paddingBottom: Spacing.s8,
  },
  searchBox: {
    height: 44,
    borderRadius: Radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.s16,
    gap: Spacing.s8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  clearBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBarWrap: {
    height: 44,
  },
  filterBarContent: {
    paddingHorizontal: Spacing.s16,
    alignItems: 'center',
    gap: Spacing.s8,
  },
  filterPill: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  filterPillText: {
    fontSize: 13,
  },
  manageChip: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  manageChipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: Spacing.s16,
    paddingTop: Spacing.s8,
    paddingBottom: 96,
    gap: Spacing.s12,
  },
  gridRow: {
    gap: Spacing.s12,
  },
  noteCard: {
    borderRadius: Radius.r16,
    paddingLeft: 14,
    paddingRight: 6,
    paddingTop: 12,
    paddingBottom: 12,
  },
  noteCardGrid: {
    flex: 1,
    minHeight: 158,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  pinIcon: {
    marginTop: 3,
    marginRight: 4,
  },
  cardTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
  },
  menuBtn: {
    width: 30,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
    paddingRight: 8,
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingRight: 8,
  },
  catBadge: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    flexShrink: 1,
  },
  catBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  timeLabel: {
    fontSize: 11,
    flexShrink: 1,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.s32,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: Spacing.s12,
  },
  emptySub: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 20,
  },
  emptyBtn: {
    marginTop: Spacing.s16,
    paddingHorizontal: Spacing.s20,
    paddingVertical: 10,
    borderRadius: Radius.pill,
  },
  emptyBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: Spacing.s16,
    bottom: Spacing.s16,
    height: 50,
    borderRadius: Radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 6,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
  },
  fabLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  menuBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  menuDismiss: {
    flex: 1,
  },
  menuSheet: {
    borderTopLeftRadius: Radius.r24,
    borderTopRightRadius: Radius.r24,
    borderTopWidth: 1,
    padding: Spacing.s20,
    gap: 4,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: Spacing.s8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s12,
    paddingVertical: 13,
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: '500',
  },
});
