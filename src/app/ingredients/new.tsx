import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, MaxContentWidth } from '@/constants/theme';
import { useStore } from '@/store/StoreContext';
import { useTheme } from '@/hooks/use-theme';
import { CATEGORIES, UNITS, UNIT_LABELS, genId, type Unit } from '@/types';

export default function NewIngredientScreen() {
  const { dispatch } = useStore();
  const router = useRouter();
  const theme = useTheme();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [defaultUnit, setDefaultUnit] = useState<Unit>('g');

  const handleSave = () => {
    if (!name.trim()) return;
    dispatch({
      type: 'ADD_INGREDIENT',
      payload: {
        id: genId(),
        name: name.trim(),
        category,
        defaultUnit,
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
          Nuevo ingrediente
        </ThemedText>

        <ThemedText type="default">Nombre</ThemedText>
        <TextInput
          style={inputStyle}
          value={name}
          onChangeText={setName}
          placeholder="Ej: Tomate perita"
          placeholderTextColor={theme.textSecondary}
        />

        <ThemedText type="default" style={{ marginTop: Spacing.three }}>
          Categoría
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.chips}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[
                styles.chip,
                { backgroundColor: category === c ? '#3c87f7' : theme.backgroundSelected },
              ]}>
              <ThemedText
                type="small"
                style={{ color: category === c ? '#fff' : theme.text }}>
                {c}
              </ThemedText>
            </Pressable>
          ))}
        </ThemedView>

        <ThemedText type="default" style={{ marginTop: Spacing.three }}>
          Unidad por defecto
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.chips}>
          {UNITS.map((u) => (
            <Pressable
              key={u}
              onPress={() => setDefaultUnit(u)}
              style={[
                styles.chip,
                { backgroundColor: defaultUnit === u ? '#3c87f7' : theme.backgroundSelected },
              ]}>
              <ThemedText
                type="small"
                style={{ color: defaultUnit === u ? '#fff' : theme.text }}>
                {UNIT_LABELS[u]}
              </ThemedText>
            </Pressable>
          ))}
        </ThemedView>

        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [
            styles.saveBtn,
            { opacity: name.trim() ? 1 : 0.5 },
            pressed && { opacity: 0.7 },
          ]}>
          <ThemedText type="default" style={styles.saveBtnText}>
            Guardar
          </ThemedText>
        </Pressable>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.four, gap: Spacing.two, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' },
  title: { marginBottom: Spacing.three },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one, borderRadius: Spacing.two, padding: Spacing.two },
  chip: { paddingHorizontal: Spacing.three, paddingVertical: Spacing.one, borderRadius: Spacing.five },
  saveBtn: { marginTop: Spacing.five, backgroundColor: '#3c87f7', padding: Spacing.three, borderRadius: Spacing.three, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '600' },
});
