import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useStore } from '@/store/StoreContext';
import { useTheme } from '@/hooks/use-theme';
import { calcIngredientCost } from '@/types';

export default function DashboardScreen() {
  const { state } = useStore();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const totalIngredients = state.ingredients.length;
  const totalRecipes = state.recipes.length;
  const totalPrices = state.prices.length;

  const cheapestRecipe = state.recipes
    .map((r) => {
      const ingredients = state.recipeIngredients.filter((ri) => ri.recipeId === r.id);
      const cost = ingredients.reduce((sum, ri) => {
        const prices = state.prices.filter((p) => p.ingredientId === ri.ingredientId);
        if (prices.length === 0) return sum;
        const best = prices.reduce((a, b) =>
          calcIngredientCost(ri.quantity, ri.unit, a) <
          calcIngredientCost(ri.quantity, ri.unit, b)
            ? a
            : b,
        );
        return sum + calcIngredientCost(ri.quantity, ri.unit, best);
      }, 0);
      return { name: r.name, cost, id: r.id };
    })
    .sort((a, b) => a.cost - b.cost);

  return (
    <ScrollView style={{ flex: 1 }}>
      <ThemedView style={[styles.container, { paddingTop: insets.top + Spacing.five }]}>
        <ThemedText type="title" style={styles.title}>
          Costo Recetas
        </ThemedText>
        <ThemedText type="default" themeColor="textSecondary" style={styles.subtitle}>
          Contabilidad de ingredientes y recetas
        </ThemedText>

        <ThemedView style={styles.statsRow}>
          <ThemedView type="backgroundElement" style={styles.statCard}>
            <ThemedText type="subtitle">{totalIngredients}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Ingredientes
            </ThemedText>
          </ThemedView>
          <ThemedView type="backgroundElement" style={styles.statCard}>
            <ThemedText type="subtitle">{totalPrices}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Precios
            </ThemedText>
          </ThemedView>
          <ThemedView type="backgroundElement" style={styles.statCard}>
            <ThemedText type="subtitle">{totalRecipes}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Recetas
            </ThemedText>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.quickActions}>
          <ThemedText type="subtitle">Acciones rápidas</ThemedText>
          <Pressable
            onPress={() => router.push('/ingredients/new' as any)}
            style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.7 }]}>
            <ThemedText type="default" style={{ color: '#fff' }}>
              + Nuevo ingrediente
            </ThemedText>
          </Pressable>
          <Pressable
            onPress={() => router.push('/recipes/new' as any)}
            style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.7 }]}>
            <ThemedText type="default" style={{ color: '#fff' }}>
              + Nueva receta
            </ThemedText>
          </Pressable>
        </ThemedView>

        {cheapestRecipe.length > 0 && (
          <ThemedView style={styles.cheapestSection}>
            <ThemedText type="subtitle">Recetas por costo</ThemedText>
            {cheapestRecipe.map((r, i) => (
              <Pressable
                key={r.id}
                onPress={() => router.push(`/recipes/${r.id}` as any)}
                style={({ pressed }) => [
                  styles.cheapestItem,
                  pressed && { opacity: 0.7 },
                ]}>
                <ThemedView type="backgroundElement" style={styles.cheapestItemInner}>
                  <ThemedView style={styles.rankRow}>
                    <ThemedText
                      type="small"
                      style={{
                        color: i === 0 ? '#3c87f7' : theme.textSecondary,
                        fontWeight: i === 0 ? '700' : '400',
                      }}>
                      #{i + 1}
                    </ThemedText>
                    <ThemedText type="default">{r.name}</ThemedText>
                  </ThemedView>
                  <ThemedText type="default" style={{ fontWeight: '600' }}>
                    ${r.cost.toFixed(2)}
                  </ThemedText>
                </ThemedView>
              </Pressable>
            ))}
          </ThemedView>
        )}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  title: { textAlign: 'center' },
  subtitle: { textAlign: 'center' },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.three,
    width: '100%',
  },
  statCard: {
    flex: 1,
    padding: Spacing.three,
    borderRadius: Spacing.three,
    alignItems: 'center',
    gap: Spacing.one,
  },
  quickActions: {
    width: '100%',
    gap: Spacing.two,
  },
  actionBtn: {
    backgroundColor: '#3c87f7',
    padding: Spacing.three,
    borderRadius: Spacing.three,
    alignItems: 'center',
  },
  cheapestSection: {
    width: '100%',
    gap: Spacing.two,
  },
  cheapestItem: {
    width: '100%',
  },
  cheapestItemInner: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
});
