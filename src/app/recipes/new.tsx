import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, MaxContentWidth } from '@/constants/theme';
import { useStore } from '@/store/StoreContext';
import { useTheme } from '@/hooks/use-theme';
import { genId } from '@/types';

export default function NewRecipeScreen() {
  const { dispatch } = useStore();
  const router = useRouter();
  const theme = useTheme();
  const [name, setName] = useState('');
  const [servings, setServings] = useState('1');
  const [instructions, setInstructions] = useState('');

  const handleSave = () => {
    if (!name.trim()) return;
    dispatch({
      type: 'ADD_RECIPE',
      payload: {
        id: genId(),
        name: name.trim(),
        instructions: instructions.trim(),
        servings: parseInt(servings) || 1,
        createdAt: Date.now(),
      },
    });
    router.back();
  };

  const inputStyle = {
    backgroundColor: theme.backgroundElement,
    color: theme.text,
    borderRadius: Spacing.two,
    padding: Spacing.three,
    fontSize: 16,
  };

  return (
    <ScrollView style={{ flex: 1 }}>
      <ThemedView style={styles.container}>
        <ThemedText type="title" style={styles.title}>
          Nueva receta
        </ThemedText>

        <ThemedText type="default">Nombre</ThemedText>
        <TextInput
          style={inputStyle}
          value={name}
          onChangeText={setName}
          placeholder="Ej: Tortilla de papa"
          placeholderTextColor={theme.textSecondary}
        />

        <ThemedText type="default" style={{ marginTop: Spacing.three }}>
          Porciones
        </ThemedText>
        <TextInput
          style={inputStyle}
          value={servings}
          onChangeText={setServings}
          keyboardType="number-pad"
          placeholder="1"
          placeholderTextColor={theme.textSecondary}
        />

        <ThemedText type="default" style={{ marginTop: Spacing.three }}>
          Instrucciones
        </ThemedText>
        <TextInput
          style={[inputStyle, { minHeight: 100, textAlignVertical: 'top' }]}
          value={instructions}
          onChangeText={setInstructions}
          placeholder="Opcional: describí el paso a paso..."
          placeholderTextColor={theme.textSecondary}
          multiline
        />

        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [
            styles.saveBtn,
            { opacity: name.trim() ? 1 : 0.5 },
            pressed && { opacity: 0.7 },
          ]}>
          <ThemedText type="default" style={styles.saveBtnText}>
            Guardar receta
          </ThemedText>
        </Pressable>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.four,
    gap: Spacing.two,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  title: { marginBottom: Spacing.three },
  saveBtn: {
    marginTop: Spacing.five,
    backgroundColor: '#3c87f7',
    padding: Spacing.three,
    borderRadius: Spacing.three,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: '600' },
});
