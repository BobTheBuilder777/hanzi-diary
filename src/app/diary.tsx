import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WordCard } from '@/components/word-card';
import { getEncountersForWord, getRecentEncounters } from "../db/encounters";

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
            <WordCard
              key={encounter.simplified}
              history={getEncountersForWord(encounter.simplified)}
              onChange={() => setWords(getRecentEncounters(1000))}
            />
          ))}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}