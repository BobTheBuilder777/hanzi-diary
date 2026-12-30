import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { getRecentEncounters } from "../db/encounters";

export default function DiaryScreen() {
  const [words, setWords] = useState(() => getRecentEncounters(1000));
  useFocusEffect(
  useCallback(() => {
    setWords(getRecentEncounters(1000));
  }, [])
);

  return (
    <ThemedView style={{ flex: 1, paddingHorizontal: 24 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ThemedText type="title">Diary</ThemedText>
        <ScrollView contentContainerStyle={{ gap: 16, paddingVertical: 16 }}>
          {words.map((encounter) => (
            <ThemedView key={encounter.id} type="backgroundElement" style={{ padding: 16, borderRadius: 24 }}>
              <ThemedText type="title">{encounter.simplified}</ThemedText>
              <ThemedText>{new Date(encounter.logged_at).toLocaleDateString()}</ThemedText>
              <ThemedText>{encounter.note}</ThemedText>
            </ThemedView>
          ))}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}