import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

type NotePopupProps = {
  word: string;
  startingNote: string;
  onSave: (note: string) => void;
  onCancel: () => void;
};

export function NotePopup({ word, startingNote, onSave, onCancel }: NotePopupProps) {
  const [note, setNote] = useState(startingNote);

  return (
    <Modal transparent animationType="fade" onRequestClose={onCancel}>
      <KeyboardAvoidingView
        behavior="padding"
        style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0, 0, 0, 0.4)' }}
      >
        <ThemedView style={{ padding: 24, borderRadius: 24, gap: 16 }}>
          <ThemedText type="title">{word}</ThemedText>
          <TextInput
            style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 16, fontSize: 18 }}
            value={note}
            onChangeText={setNote}
            placeholder="Where did you see it?"
            autoFocus
            multiline
          />
          <Pressable onPress={() => onSave(note)}>
            <ThemedText>Save</ThemedText>
          </Pressable>
          <Pressable onPress={onCancel}>
            <ThemedText>Cancel</ThemedText>
          </Pressable>
        </ThemedView>
      </KeyboardAvoidingView>
    </Modal>
  );
}