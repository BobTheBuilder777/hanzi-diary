import { NotePopup } from '@/components/note-popup';
import * as Device from 'expo-device';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import "../db/connection";

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebBadge } from '@/components/web-badge';
import { WordCard } from '@/components/word-card';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useFocusEffect } from 'expo-router';
import { getEncounterCount, getEncountersForWord, getRecentEncounters, insertEncounter } from "../db/encounters";


function getDevMenuHint() {
  if (Platform.OS === 'web') {
    return <ThemedText type="small">use browser devtools</ThemedText>;
  }
  if (Device.isDevice) {
    return (
      <ThemedText type="small">
        shake device or press <ThemedText type="code">m</ThemedText> in terminal
      </ThemedText>
    );
  }
  const shortcut = Platform.OS === 'android' ? 'cmd+m (or ctrl+m)' : 'cmd+d';
  return (
    <ThemedText type="small">
      press <ThemedText type="code">{shortcut}</ThemedText>
    </ThemedText>
  );
}

type Word = {
  id: number;
  traditional: string;
  simplified: string;
  pinyin: string;
  definition: string;
};

type WordToLog = {
  simplified: string;
  traditional?: string;
  pinyin?: string;
};
export default function HomeScreen() {
  const db = useSQLiteContext();
  const [query, setQuery] = useState('')
  const results = query
    ? db.getAllSync<Word>(
      // select all columns from the words table, and return the row FIRST RULE: where the simplified, pinyin_search, or definition matches input, and order in descending order by pinyin
      // if first rule does not return any result for example when the search was not simplified chinese or pinyin, but is english instead, for example, 'tea'. 
      // for english input, order the output by exact matches of the definition with the input 
        "SELECT * FROM words WHERE simplified = ? OR pinyin_search = ? OR definition LIKE ? ORDER BY simplified = ? DESC, pinyin_search = ? DESC, replace(replace(replace('/' || definition || '/', ' (', '/'), '; ', '/'), '/to ', '/') LIKE ? DESC, (definition LIKE 'variant of%' OR definition LIKE 'old variant of%' OR pinyin GLOB '[A-Z]*'), length(simplified), (SELECT COUNT(*) FROM words AS longer WHERE longer.simplified > words.simplified AND longer.simplified < words.simplified || char(65535)) DESC LIMIT 50",
        [query, query.toLowerCase(), `%${query}%`, query, query.toLowerCase(), `%/${query}/%`]
      )
    : [];

  const notInDictionary = /[\u4e00-\u9fff]/.test(query) && !results.some((word) => word.simplified === query);

  const [recent, setRecent] = useState(() => getRecentEncounters(10));
  useFocusEffect(
  useCallback(() => {
    setRecent(getRecentEncounters(10));
  }, [])
);
  const [logging, setLogging] = useState<WordToLog | null>(null);

function logWord({ simplified, traditional, pinyin }: WordToLog, note?: string) {
  insertEncounter({ simplified, traditional, pinyin, note });
  setRecent(getRecentEncounters(10));
}

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>

        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder="Type a character"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {notInDictionary && (
              <ThemedView type="backgroundElement" style={styles.result}>
                <ThemedText type="title">{query}</ThemedText>
                <ThemedText>Not in the dictionary</ThemedText>
                <Pressable onPress={() => setLogging({ simplified: query })}>
                  <ThemedText>+ Log</ThemedText>
                </Pressable>
              </ThemedView>
            )}
          {results.map((word) => (
          <ThemedView key={word.id} type="backgroundElement" style={styles.result}>
            <ThemedText type="title">{word.simplified}</ThemedText>
            <ThemedText>{word.pinyin}</ThemedText>
            <ThemedText>{word.definition}</ThemedText>
            <Pressable onPress={() => {
              setLogging(word);
            }}>
              {getEncounterCount(word.simplified) > 0 && (
            <ThemedText>Times met: {getEncounterCount(word.simplified)}</ThemedText>)}
            {getEncountersForWord(word.simplified).slice(0, 3).map((past) => (
              <ThemedText key={past.id}>
                {new Date(past.logged_at).toLocaleDateString()} {past.note}
              </ThemedText>
            ))}
            <ThemedText>+ Log</ThemedText>
            </Pressable>
          </ThemedView>
          ))}
          {/*Draws the recent encounters onto the screen*/}
          {!query && recent.map((encounter) => (
            <WordCard
              key={encounter.simplified}
              history={getEncountersForWord(encounter.simplified)}
              onChange={() => setRecent(getRecentEncounters(10))}
            />
          ))}
        </ScrollView>


        {Platform.OS === 'web' && <WebBadge />}
      </SafeAreaView> 
            {logging && (
        <NotePopup
          word={logging.simplified}
          startingNote=""
          onSave={(note) => {
            logWord(logging, note);
            setLogging(null);
          }}
          onCancel={() => setLogging(null)}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  title: {
    textAlign: 'center',
  },
  code: {
    textTransform: 'uppercase',
  },
  input: {
    alignSelf: 'stretch',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: Spacing.two,
    padding: Spacing.three,
    fontSize: 24,
  },
  scroll: {
    alignSelf: 'stretch',
  },
  scrollContent: {
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.four,
  },
  result: {
    alignSelf: 'stretch',
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.four,
  },
  stepContainer: {
    gap: Spacing.three,
    alignSelf: 'stretch',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
    borderRadius: Spacing.four,
  },
});
