import { NotePopup } from '@/components/note-popup';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { type Encounter, getEncounterCount, getEncountersForWord, getRecentEncounters, updateEncounterNote } from "../db/encounters";


export default function DiaryScreen() {
  const [words, setWords] = useState(() => getRecentEncounters(1000));
  const [openWord, setOpenWord] = useState<string | null>(null);    
  useFocusEffect(
  useCallback(() => {
    setWords(getRecentEncounters(1000));
  }, [])
);

const [editing, setEditing] = useState<Encounter | null>(null);

  return (
    <ThemedView style={{ flex: 1, paddingHorizontal: 24 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ThemedText type="title">Diary</ThemedText>
        <ScrollView contentContainerStyle={{ gap: 16, paddingVertical: 16 }}>
            {words.map((encounter) => (
            <Pressable
                key={encounter.id}
                onPress={() => setOpenWord(openWord === encounter.simplified ? null : encounter.simplified)}
            >
                <ThemedView type="backgroundElement" style={{ padding: 16, borderRadius: 24 }}>
                <ThemedText type="title">{encounter.simplified}</ThemedText>
                <ThemedText>Times met: {getEncounterCount(encounter.simplified)}</ThemedText>
                <ThemedText>
                  {new Date(encounter.logged_at).toLocaleDateString()} {encounter.note}
                </ThemedText>

                {openWord === encounter.simplified && (
                  <Pressable onPress={() => setEditing(encounter)}>
                    <ThemedText>Edit note</ThemedText>
                  </Pressable>
                )}

                {openWord === encounter.simplified &&
                getEncountersForWord(encounter.simplified).slice(1).map((older) => (
                    <ThemedText key={older.id}>
                    {new Date(older.logged_at).toLocaleDateString()} {older.note}
                    </ThemedText>
                ))}
                </ThemedView>
            </Pressable>
            ))}
        </ScrollView>
      </SafeAreaView>
            {editing && (
        <NotePopup
          word={editing.simplified}
          startingNote={editing.note ?? ""}
          onSave={(note) => {
            updateEncounterNote(editing.id, note);
            setWords(getRecentEncounters(1000));
            setEditing(null);
          }}
          onCancel={() => setEditing(null)}
        />
      )}
    </ThemedView>
  );
}