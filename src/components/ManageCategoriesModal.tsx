import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useState } from 'react';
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
import { Radius, Spacing, type ZenTheme } from '../theme/tokens';

interface ManageCategoriesModalProps {
  visible: boolean;
  theme: ZenTheme;
  categories: string[];
  countNotesInCategory: (cat: string) => number;
  onAdd: (name: string) => { ok: boolean; error?: string };
  onRename: (oldName: string, newName: string) => { ok: boolean; error?: string };
  onDelete: (name: string) => void;
  onClose: () => void;
}

export function ManageCategoriesModal({
  visible,
  theme,
  categories,
  countNotesInCategory,
  onAdd,
  onRename,
  onDelete,
  onClose,
}: ManageCategoriesModalProps) {
  const [newName, setNewName] = useState('');
  const [addError, setAddError] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [renameError, setRenameError] = useState<string | null>(null);

  const handleAdd = () => {
    const res = onAdd(newName);
    if (!res.ok) {
      setAddError(res.error ?? 'Gagal menambah filter');
      return;
    }
    setNewName('');
    setAddError(null);
  };

  const handleStartRename = (cat: string) => {
    setEditingName(cat);
    setRenameValue(cat);
    setRenameError(null);
  };

  const handleConfirmRename = () => {
    if (!editingName) return;
    const res = onRename(editingName, renameValue);
    if (!res.ok) {
      setRenameError(res.error ?? 'Gagal mengubah nama');
      return;
    }
    setEditingName(null);
    setRenameValue('');
    setRenameError(null);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdrop, { backgroundColor: theme.overlay }]}
      >
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: theme.border }]} />
          <Text style={[styles.title, { color: theme.text }]}>
            Kelola Filter
          </Text>
          <Text style={[styles.subtitle, { color: theme.muted }]}>
            Tambah, ubah nama, atau hapus filter catatan Anda.
          </Text>

          <View style={styles.addRow}>
            <TextInput
              value={newName}
              onChangeText={(text) => {
                setNewName(text);
                if (addError) setAddError(null);
              }}
              onSubmitEditing={handleAdd}
              returnKeyType="done"
              placeholder="Nama filter baru, mis. Kuliah"
              placeholderTextColor={theme.muted}
              style={[
                styles.input,
                { backgroundColor: theme.container, color: theme.text },
              ]}
            />
            <Pressable
              onPress={handleAdd}
              style={({ pressed }) => [
                styles.addBtn,
                { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Text style={styles.addLabel}>Tambah</Text>
            </Pressable>
          </View>
          {addError ? (
            <Text style={[styles.errorText, { color: theme.danger }]}>
              {addError}
            </Text>
          ) : null}

          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
          >
            {categories.length === 0 ? (
              <Text style={[styles.emptyText, { color: theme.muted }]}>
                Belum ada filter kustom. Tambahkan di atas.
              </Text>
            ) : (
              categories.map((cat) => {
                const isEditing = editingName === cat;
                const count = countNotesInCategory(cat);
                return (
                  <View
                    key={cat}
                    style={[
                      styles.itemCard,
                      { backgroundColor: theme.container },
                    ]}
                  >
                    {isEditing ? (
                      <View style={styles.renameColumn}>
                        <View style={styles.renameRow}>
                          <TextInput
                            value={renameValue}
                            onChangeText={(t) => {
                              setRenameValue(t);
                              if (renameError) setRenameError(null);
                            }}
                            autoFocus
                            onSubmitEditing={handleConfirmRename}
                            returnKeyType="done"
                            style={[
                              styles.renameInput,
                              {
                                backgroundColor: theme.card,
                                color: theme.text,
                                borderColor: theme.border,
                              },
                            ]}
                          />
                          <Pressable
                            onPress={handleConfirmRename}
                            style={styles.iconAction}
                            accessibilityLabel="Simpan nama filter"
                          >
                            <MaterialIcons
                              name="check"
                              size={21}
                              color={theme.primary}
                            />
                          </Pressable>
                          <Pressable
                            onPress={() => setEditingName(null)}
                            style={styles.iconAction}
                            accessibilityLabel="Batal ubah nama"
                          >
                            <MaterialIcons
                              name="close"
                              size={21}
                              color={theme.muted}
                            />
                          </Pressable>
                        </View>
                        {renameError ? (
                          <Text
                            style={[styles.renameError, { color: theme.danger }]}
                          >
                            {renameError}
                          </Text>
                        ) : null}
                      </View>
                    ) : (
                      <>
                        <MaterialIcons
                          name="label-outline"
                          size={20}
                          color={theme.muted}
                        />
                        <View style={styles.itemText}>
                          <Text
                            numberOfLines={1}
                            style={[styles.itemTitle, { color: theme.text }]}
                          >
                            {cat}
                          </Text>
                          <Text
                            style={[styles.itemSub, { color: theme.muted }]}
                          >
                            {count} catatan
                          </Text>
                        </View>
                        <Pressable
                          onPress={() => handleStartRename(cat)}
                          style={styles.iconAction}
                          accessibilityLabel="Ubah nama filter"
                        >
                          <MaterialIcons
                            name="edit"
                            size={19}
                            color={theme.muted}
                          />
                        </Pressable>
                        <Pressable
                          onPress={() => onDelete(cat)}
                          style={styles.iconAction}
                          accessibilityLabel="Hapus filter"
                        >
                          <MaterialIcons
                            name="delete-outline"
                            size={20}
                            color={theme.danger}
                          />
                        </Pressable>
                      </>
                    )}
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  dismissArea: {
    flex: 1,
  },
  sheet: {
    maxHeight: '80%',
    borderTopLeftRadius: Radius.r24,
    borderTopRightRadius: Radius.r24,
    borderTopWidth: 1,
    paddingTop: Spacing.s8,
    paddingHorizontal: Spacing.s20,
    paddingBottom: Spacing.s20,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 999,
    alignSelf: 'center',
    marginBottom: Spacing.s12,
  },
  title: {
    fontSize: 19,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
    marginBottom: Spacing.s16,
  },
  addRow: {
    flexDirection: 'row',
    gap: Spacing.s8,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: 46,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.s16,
    fontSize: 14,
  },
  addBtn: {
    height: 46,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.s20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 12,
    marginTop: 6,
    paddingLeft: Spacing.s12,
  },
  list: {
    marginTop: Spacing.s16,
  },
  listContent: {
    gap: Spacing.s8,
    paddingBottom: Spacing.s8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: Spacing.s24,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.r16,
    paddingLeft: Spacing.s16,
    paddingRight: Spacing.s8,
    paddingVertical: Spacing.s8,
    gap: Spacing.s12,
  },
  itemText: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  itemSub: {
    fontSize: 12,
    marginTop: 1,
  },
  iconAction: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  renameColumn: {
    flex: 1,
    paddingRight: 2,
  },
  renameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  renameInput: {
    flex: 1,
    height: 40,
    borderRadius: Radius.r12,
    borderWidth: 1,
    paddingHorizontal: Spacing.s12,
    fontSize: 14,
  },
  renameError: {
    fontSize: 12,
    marginTop: 4,
  },
});
