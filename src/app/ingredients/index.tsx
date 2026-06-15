import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useStore } from '@/store/StoreContext';
import { useTheme } from '@/hooks/use-theme';
import type { Ingredient } from '@/types';

export default function IngredientsScreen() {
  const { state } = useStore();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');

  const filtered = state.ingredients.filter((i) =>
    i.name.toLowerCase().includes(search.toLowerCase()),
  );

  const renderItem = ({ item }: { item: Ingredient }) => (
    <Pressable
      onPress={() => router.push(`/ingredients/${item.id}` as any)}
      style={({ pressed }) => [styles.item, pressed && { opacity: 0.7 }]}>
      <ThemedView type="backgroundElement" style={styles.itemInner}>
        <ThemedText type="default">{item.name}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {item.category}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={[styles.header, { paddingTop: insets.top + Spacing.three }]}>
        <ThemedText type="subtitle">Ingredientes</ThemedText>
        <Pressable
          onPress={() => router.push('/ingredients/new' as any)}
          style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.7 }]}>
          <ThemedText type="default" style={styles.addBtnText}>
            + Nuevo
          </ThemedText>
        </Pressable>
      </ThemedView>
      {filtered.length === 0 ? (
        <ThemedView style={styles.empty}>
          <ThemedText type="default" themeColor="textSecondary">
            No hay ingredientes aún
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Presiona "+ Nuevo" para agregar uno
          </ThemedText>
        </ThemedView>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  addBtn: {
    backgroundColor: '#3c87f7',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.two,
  },
  addBtnText: { color: '#fff', fontWeight: '600' },
  list: { paddingHorizontal: Spacing.four, paddingBottom: BottomTabInset + Spacing.three },
  item: { marginBottom: Spacing.two },
  itemInner: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.two },
});
