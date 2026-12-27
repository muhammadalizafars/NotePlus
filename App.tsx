import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AlarmRingingModal } from './src/components/AlarmRingingModal';
import { MiniPomodoroBar } from './src/components/MiniPomodoroBar';
import { NoteEditorModal } from './src/components/NoteEditorModal';
import { PomodoroSettingsModal } from './src/components/PomodoroSettingsModal';
import { useNotes } from './src/hooks/useNotes';
import { usePomodoro } from './src/hooks/usePomodoro';
import { NotesScreen } from './src/screens/NotesScreen';
import { PomodoroScreen } from './src/screens/PomodoroScreen';
import { getZenTheme, Radius, Spacing, withAlpha } from './src/theme/tokens';
import { PHASE_META, type Note } from './src/types/models';

export default function App() {
  return (
    <SafeAreaProvider>
      <NotePlusApp />
    </SafeAreaProvider>
  );
}

function NotePlusApp() {
  const colorScheme = useColorScheme();
  const theme = getZenTheme(colorScheme);

  const notesState = useNotes();
  const pomodoro = usePomodoro();

  const [tab, setTab] = useState<'pomodoro' | 'notes'>('pomodoro');
  const [isZenMode, setIsZenMode] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editorVisible, setEditorVisible] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [undoNote, setUndoNote] = useState<Note | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
  }, []);

  const linkedNote = notesState.getById(pomodoro.linkedNoteId);
  const isPomodoroTab = tab === 'pomodoro';
  const zenActive = isPomodoroTab && isZenMode;

  const openNoteEditor = (note: Note | null) => {
    setEditingNote(note);
    setEditorVisible(true);
  };

  const handleStartPomodoroForNote = (note: Note) => {
    pomodoro.linkNote(note.id);
    if (pomodoro.phase !== 'focus') {
      pomodoro.selectPhase('focus');
    }
    setTab('pomodoro');
  };

  const showUndoToast = (removed: Note) => {
    setUndoNote(removed);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(() => {
      setUndoNote(null);
    }, 4500);
  };

  const handleDeleteNoteById = (id: string) => {
    const removed = notesState.deleteNote(id);
    if (!removed) return;
    if (pomodoro.linkedNoteId === removed.id) {
      pomodoro.linkNote(null);
    }
    showUndoToast(removed);
  };

  const handleUndoDelete = () => {
    if (!undoNote) return;
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    notesState.restoreNote(undoNote);
    setUndoNote(null);
  };

  const activePhaseAccent = theme.phaseColors[pomodoro.phase];

  return (
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={[styles.root, { backgroundColor: theme.surface }]}
    >
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />

      {/* Header */}
      <View style={styles.appBar}>
        <Text style={[styles.appBarTitle, { color: theme.text }]}>
          {isPomodoroTab ? (zenActive ? '' : 'Note+') : 'Catatan'}
        </Text>
        <View style={styles.appBarActions}>
          {isPomodoroTab ? (
            <>
              <Pressable
                onPress={() => setIsZenMode((v) => !v)}
                accessibilityLabel={
                  zenActive ? 'Keluar Mode Fokus' : 'Mode Fokus Penuh'
                }
                style={({ pressed }) => [
                  styles.headerBtn,
                  { opacity: pressed ? 0.6 : 1 },
                ]}
              >
                <MaterialIcons
                  name={zenActive ? 'close-fullscreen' : 'spa'}
                  size={23}
                  color={theme.text}
                />
              </Pressable>
              {!zenActive ? (
                <Pressable
                  onPress={() => setSettingsOpen(true)}
                  accessibilityLabel="Pengaturan Pomodoro"
                  style={({ pressed }) => [
                    styles.headerBtn,
                    { opacity: pressed ? 0.6 : 1 },
                  ]}
                >
                  <MaterialIcons name="tune" size={23} color={theme.text} />
                </Pressable>
              ) : null}
            </>
          ) : (
            <Pressable
              onPress={notesState.toggleLayoutMode}
              accessibilityLabel={
                notesState.isGridView ? 'Tampilan daftar' : 'Tampilan kisi'
              }
              style={({ pressed }) => [
                styles.headerBtn,
                { opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <MaterialIcons
                name={notesState.isGridView ? 'view-list' : 'grid-view'}
                size={23}
                color={theme.text}
              />
            </Pressable>
          )}
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.body}>
        {isPomodoroTab ? (
          <PomodoroScreen
            theme={theme}
            phase={pomodoro.phase}
            settings={pomodoro.settings}
            stats={pomodoro.stats}
            progress={pomodoro.progress}
            formattedTime={pomodoro.formattedTime}
            isRunning={pomodoro.isRunning}
            isZenMode={zenActive}
            linkedNote={linkedNote}
            allNotes={notesState.allNotes}
            onSelectPhase={pomodoro.selectPhase}
            onToggleStartPause={pomodoro.toggleStartPause}
            onReset={pomodoro.reset}
            onSkip={pomodoro.skipPhase}
            onLinkNote={pomodoro.linkNote}
            onOpenNote={(note) => openNoteEditor(note)}
          />
        ) : (
          <NotesScreen
            theme={theme}
            notes={notesState.filteredNotes}
            categories={notesState.categories}
            searchQuery={notesState.searchQuery}
            selectedCategory={notesState.selectedCategory}
            pinnedOnly={notesState.pinnedOnly}
            isGridView={notesState.isGridView}
            linkedNoteId={pomodoro.linkedNoteId}
            countNotesInCategory={notesState.countNotesInCategory}
            onChangeSearch={notesState.setSearchQuery}
            onSelectCategory={notesState.setSelectedCategory}
            onSetPinnedOnly={notesState.setPinnedOnly}
            onClearFilters={notesState.clearFilters}
            onAddCategory={notesState.addCategory}
            onRenameCategory={notesState.renameCategory}
            onDeleteCategory={notesState.deleteCategory}
            onOpenNote={(note) => openNoteEditor(note)}
            onNewNote={() => openNoteEditor(null)}
            onTogglePin={notesState.togglePin}
            onStartPomodoro={handleStartPomodoroForNote}
            onDeleteNote={(note) => handleDeleteNoteById(note.id)}
          />
        )}

        {/* Undo delete snackbar */}
        {undoNote ? (
          <View
            style={[
              styles.undoToast,
              { backgroundColor: theme.isDark ? '#282D38' : '#1A1918' },
            ]}
          >
            <Text numberOfLines={1} style={styles.undoText}>
              Catatan &quot;{undoNote.title || 'Tanpa judul'}&quot; dihapus
            </Text>
            <Pressable onPress={handleUndoDelete} style={styles.undoAction}>
              <Text style={[styles.undoLabel, { color: theme.primary }]}>
                Urungkan
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      {/* Bottom Chrome (Mini bar + 2-tab Zen nav bar) */}
      {!zenActive ? (
        <View>
          {!isPomodoroTab && pomodoro.isMidSession ? (
            <MiniPomodoroBar
              theme={theme}
              phase={pomodoro.phase}
              progress={pomodoro.progress}
              formattedTime={pomodoro.formattedTime}
              isRunning={pomodoro.isRunning}
              linkedNoteTitle={linkedNote?.title ?? null}
              onPress={() => setTab('pomodoro')}
              onTogglePlayPause={pomodoro.toggleStartPause}
            />
          ) : null}

          <View
            style={[
              styles.navBar,
              {
                backgroundColor: theme.surface,
                borderTopColor: theme.border,
              },
            ]}
          >
            <NavTab
              theme={theme}
              icon="timer"
              label="Pomodoro"
              selected={isPomodoroTab}
              onPress={() => setTab('pomodoro')}
            />
            <NavTab
              theme={theme}
              icon="sticky-note-2"
              label="Catatan"
              selected={!isPomodoroTab}
              onPress={() => {
                setIsZenMode(false);
                setTab('notes');
              }}
            />
          </View>
        </View>
      ) : null}

      {/* Modals */}
      <PomodoroSettingsModal
        visible={settingsOpen}
        theme={theme}
        settings={pomodoro.settings}
        onClose={() => setSettingsOpen(false)}
        onSave={pomodoro.updateSettings}
      />

      <NoteEditorModal
        visible={editorVisible}
        theme={theme}
        initialNote={editingNote}
        categories={notesState.categories}
        onAddCategory={notesState.addCategory}
        onSaveNew={notesState.addNote}
        onUpdate={notesState.updateNote}
        onDelete={handleDeleteNoteById}
        onStartPomodoro={handleStartPomodoroForNote}
        onClose={() => setEditorVisible(false)}
      />

      <AlarmRingingModal
        visible={pomodoro.isAlarmRinging}
        theme={theme}
        accentColor={activePhaseAccent}
        title={pomodoro.ringingTitle ?? 'Sesi Selesai'}
        message={
          pomodoro.ringingMessage ?? 'Waktunya beralih ke fase berikutnya.'
        }
        primaryLabel={`Lanjut ${PHASE_META[pomodoro.phase].shortLabel}`}
        secondaryLabel="Matikan Alarm"
        onPrimary={() => pomodoro.dismissAlarm(true)}
        onSecondary={() => pomodoro.dismissAlarm(false)}
      />
    </SafeAreaView>
  );
}

function NavTab({
  theme,
  icon,
  label,
  selected,
  onPress,
}: {
  theme: ReturnType<typeof getZenTheme>;
  icon: 'timer' | 'sticky-note-2';
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.navTab}>
      <View
        style={[
          styles.navIndicator,
          selected && {
            backgroundColor: withAlpha(
              theme.primary,
              theme.isDark ? 0.2 : 0.13,
            ),
          },
        ]}
      >
        <MaterialIcons
          name={icon}
          size={22}
          color={selected ? theme.primary : theme.muted}
        />
      </View>
      <Text
        style={[
          styles.navLabel,
          {
            color: selected ? theme.text : theme.muted,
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
  root: {
    flex: 1,
  },
  appBar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: Spacing.s20,
    paddingRight: Spacing.s12,
  },
  appBarTitle: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  appBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
  },
  navBar: {
    height: 66,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  navTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  navIndicator: {
    width: 56,
    height: 30,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  navLabel: {
    fontSize: 12,
  },
  undoToast: {
    position: 'absolute',
    left: Spacing.s16,
    right: Spacing.s16,
    bottom: Spacing.s12,
    borderRadius: Radius.r12,
    paddingHorizontal: Spacing.s16,
    paddingVertical: Spacing.s12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s12,
  },
  undoText: {
    flex: 1,
    color: '#F8F7F4',
    fontSize: 13,
  },
  undoAction: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  undoLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
});
