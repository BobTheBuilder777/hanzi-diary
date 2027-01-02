import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { NotePopup } from '@/components/note-popup';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { deleteEncounter, type Encounter, updateEncounterNote } from '../db/encounters';

type WordCardProps = {
  history: Encounter[];
  onChange: () => void;
};

export function WordCard({ history, onChange }: WordCardProps) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Encounter | null>(null);
  const wordsDb = useSQLiteContext();
    const meaning = wordsDb.getFirstSync<{ definition: string }>(
    "SELECT definition FROM words WHERE simplified = ? ORDER BY (definition LIKE 'variant of%' OR definition LIKE 'old variant of%' OR pinyin GLOB '[A-Z]*')",
    [history[0].simplified]
    )?.definition;
  const shown = open ? history : history.slice(0, 1);

  function confirmDelete(entry: Encounter) {
    Alert.alert('Delete this entry?', entry.simplified, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteEncounter(entry.id);
          onChange();
        },
      },
    ]);
  }

  return (
    <Pressable onPress={() => setOpen(!open)}>
      <ThemedView type="backgroundElement" style={{ padding: 16, borderRadius: 24 }}>
        <ThemedText type="title">{history[0].simplified}</ThemedText>
        <ThemedText>{meaning ?? 'Not in dictionary'}</ThemedText>
        <ThemedText>Times met: {history.length}</ThemedText>

        {shown.map((entry) => (
          <View key={entry.id}>
            <ThemedText>
              {new Date(entry.logged_at).toLocaleDateString()} {entry.note}
            </ThemedText>
            {open && (
              <View style={{ flexDirection: 'row', gap: 24 }}>
                <Pressable onPress={() => setEditing(entry)}>
                  <ThemedText>Edit note</ThemedText>
                </Pressable>
                <Pressable onPress={() => confirmDelete(entry)}>
                  <ThemedText>Delete</ThemedText>
                </Pressable>
              </View>
            )}
          </View>
        ))}
      </ThemedView>

      {editing && (
        <NotePopup
          word={editing.simplified}
          startingNote={editing.note ?? ''}
          onSave={(note) => {
            updateEncounterNote(editing.id, note);
            setEditing(null);
            onChange();
          }}
          onCancel={() => setEditing(null)}
        />
      )}
    </Pressable>
  );
}