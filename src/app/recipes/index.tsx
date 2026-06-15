import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useStore } from '@/store/StoreContext';
import type { Recipe } from '@/types';

export default function RecipesScreen() {
  const { state } = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const renderItem = ({ item }: { item: Recipe }) => (
    <Pressable
      onPress={() => router.push(`/recipes/${item.id}` as any)}
      style={({ pressed }) => [styles.item, pressed && { opacity: 0.7 }]}>
      <ThemedView type="backgroundElement" style={styles.itemInner}>
        <ThemedText type="default">{item.name}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {item.servings} porciones
        </ThemedText>
      </ThemedView>
    </Pressable>
  );

  return (
    <ThemedView style={{ flex: 1 }}>
      <ThemedView style={[styles.header, { paddingTop: insets.top + Spacing.three }]}>
        <ThemedText type="subtitle">Recetas</ThemedText>
        <Pressable
          onPress={() => router.push('/recipes/new' as any)}
          style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.7 }]}>
          <ThemedText type="default" style={styles.addBtnText}>
            + Nueva
          </ThemedText>
        </Pressable>
      </ThemedView>
      {state.recipes.length === 0 ? (
        <ThemedView style={styles.empty}>
          <ThemedText type="default" themeColor="textSecondary">
            No hay recetas aún
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Presiona "+ Nueva" para crear una
          </ThemedText>
        </ThemedView>
      ) : (
        <FlatList
          data={state.recipes}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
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
