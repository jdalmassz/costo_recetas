import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useStore } from '@/store/StoreContext';
import { useTheme } from '@/hooks/use-theme';
import {
  UNIT_LABELS,
  UNITS,
  genId,
  calcIngredientCost,
  type Unit,
  type RecipeIngredient,
} from '@/types';

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const recipe = state.recipes.find((r) => r.id === id);
  const ingredients = state.recipeIngredients.filter((ri) => ri.recipeId === id);

  const [showForm, setShowForm] = useState(false);
  const [selIngredientId, setSelIngredientId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<Unit>('g');
  const [useBestPrice, setUseBestPrice] = useState(true);
  const [selectedPriceId, setSelectedPriceId] = useState<string | null>(null);

  if (!recipe) {
    return (
      <ThemedView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ThemedText type="default">Receta no encontrada</ThemedText>
      </ThemedView>
    );
  }

  const handleAddIngredient = () => {
    const qty = parseFloat(quantity);
    if (!selIngredientId || isNaN(qty) || qty <= 0) return;
    dispatch({
      type: 'ADD_RECIPE_INGREDIENT',
      payload: {
        id: genId(),
        recipeId: id,
        ingredientId: selIngredientId,
        quantity: qty,
        unit,
        selectedPriceId: useBestPrice ? null : selectedPriceId,
      },
    });
    setSelIngredientId('');
    setQuantity('');
    setShowForm(false);
  };

  const handleDeleteRecipe = () => {
    Alert.alert('Eliminar receta', '¿Estás seguro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          dispatch({ type: 'DELETE_RECIPE', payload: id });
          router.back();
        },
      },
    ]);
  };

  const handleRemoveIngredient = (riId: string) => {
    dispatch({ type: 'DELETE_RECIPE_INGREDIENT', payload: riId });
  };

  const getIngredientName = (ingId: string) =>
    state.ingredients.find((i) => i.id === ingId)?.name ?? '?';

  const getIngredientPrices = (ingId: string) =>
    state.prices.filter((p) => p.ingredientId === ingId);

  const calcItemCost = (ri: RecipeIngredient) => {
    const prices = getIngredientPrices(ri.ingredientId);
    if (prices.length === 0) return 0;
    const targetPrice = ri.selectedPriceId
      ? prices.find((p) => p.id === ri.selectedPriceId)
      : prices.reduce((best, p) =>
          calcIngredientCost(ri.quantity, ri.unit, p) <
          calcIngredientCost(ri.quantity, ri.unit, best)
            ? p
            : best,
        );
    if (!targetPrice) return 0;
    return calcIngredientCost(ri.quantity, ri.unit, targetPrice);
  };

  const totalCost = ingredients.reduce((sum, ri) => sum + calcItemCost(ri), 0);
  const costPerServing = recipe.servings > 0 ? totalCost / recipe.servings : totalCost;

  const inputStyle = {
    backgroundColor: theme.backgroundElement,
    color: theme.text,
    borderRadius: Spacing.two,
    padding: Spacing.three,
    fontSize: 16,
  };

  return (
    <ScrollView style={{ flex: 1 }}>
      <ThemedView style={[styles.container, { paddingTop: insets.top + Spacing.three }]}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">{recipe.name}</ThemedText>
          <Pressable onPress={handleDeleteRecipe}>
            <ThemedText type="small" style={{ color: '#ff4444' }}>
              Eliminar
            </ThemedText>
          </Pressable>
        </ThemedView>
        <ThemedText type="small" themeColor="textSecondary">
          {recipe.servings} porciones
        </ThemedText>

        {recipe.instructions ? (
          <ThemedText type="default" style={{ marginTop: Spacing.two }}>
            {recipe.instructions}
          </ThemedText>
        ) : null}

        <ThemedView style={styles.costCard}>
          <ThemedText type="subtitle">Costo total: ${totalCost.toFixed(2)}</ThemedText>
          <ThemedText type="default" themeColor="textSecondary">
            ${costPerServing.toFixed(2)} por porción
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.sectionHeader}>
          <ThemedText type="subtitle">Ingredientes</ThemedText>
          <Pressable
            onPress={() => setShowForm(!showForm)}
            style={({ pressed }) => [styles.smallBtn, pressed && { opacity: 0.7 }]}>
            <ThemedText type="small" style={{ color: '#3c87f7' }}>
              {showForm ? 'Cancelar' : '+ Agregar'}
            </ThemedText>
          </Pressable>
        </ThemedView>

        {showForm && (
          <ThemedView type="backgroundElement" style={styles.form}>
            <ThemedText type="default">Ingrediente</ThemedText>
            <ThemedView type="backgroundSelected" style={styles.chips}>
              {state.ingredients.map((ing) => (
                <Pressable
                  key={ing.id}
                  onPress={() => {
                    setSelIngredientId(ing.id);
                    setUnit(ing.defaultUnit);
                  }}
                  style={[
                    styles.chip,
                    {
                      backgroundColor:
                        selIngredientId === ing.id ? '#3c87f7' : theme.backgroundElement,
                    },
                  ]}>
                  <ThemedText
                    type="small"
                    style={{ color: selIngredientId === ing.id ? '#fff' : theme.text }}>
                    {ing.name}
                  </ThemedText>
                </Pressable>
              ))}
            </ThemedView>

            <ThemedText type="default" style={{ marginTop: Spacing.two }}>
              Cantidad
            </ThemedText>
            <TextInput
              style={inputStyle}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="decimal-pad"
              placeholder="Ej: 200"
              placeholderTextColor={theme.textSecondary}
            />

            <ThemedText type="default" style={{ marginTop: Spacing.two }}>
              Unidad
            </ThemedText>
            <ThemedView type="backgroundSelected" style={styles.chips}>
              {UNITS.map((u) => (
                <Pressable
                  key={u}
                  onPress={() => setUnit(u)}
                  style={[
                    styles.chip,
                    { backgroundColor: unit === u ? '#3c87f7' : theme.backgroundElement },
                  ]}>
                  <ThemedText type="small" style={{ color: unit === u ? '#fff' : theme.text }}>
                    {UNIT_LABELS[u]}
                  </ThemedText>
                </Pressable>
              ))}
            </ThemedView>

            {selIngredientId && getIngredientPrices(selIngredientId).length > 0 && (
              <>
                <ThemedText type="default" style={{ marginTop: Spacing.two }}>
                  Usar precio
                </ThemedText>
                <ThemedView type="backgroundSelected" style={styles.chips}>
                  <Pressable
                    onPress={() => {
                      setUseBestPrice(true);
                      setSelectedPriceId(null);
                    }}
                    style={[
                      styles.chip,
                      { backgroundColor: useBestPrice ? '#3c87f7' : theme.backgroundElement },
                    ]}>
                    <ThemedText
                      type="small"
                      style={{ color: useBestPrice ? '#fff' : theme.text }}>
                      Mejor precio
                    </ThemedText>
                  </Pressable>
                  {getIngredientPrices(selIngredientId).map((p) => (
                    <Pressable
                      key={p.id}
                      onPress={() => {
                        setUseBestPrice(false);
                        setSelectedPriceId(p.id);
                      }}
                      style={[
                        styles.chip,
                        {
                          backgroundColor:
                            selectedPriceId === p.id ? '#3c87f7' : theme.backgroundElement,
                        },
                      ]}>
                      <ThemedText
                        type="small"
                        style={{ color: selectedPriceId === p.id ? '#fff' : theme.text }}>
                        ${p.cost} / {p.amount}
                        {UNIT_LABELS[p.unit]}
                        {p.supplier ? ` (${p.supplier})` : ''}
                      </ThemedText>
                    </Pressable>
                  ))}
                </ThemedView>
              </>
            )}

            <Pressable
              onPress={handleAddIngredient}
              style={({ pressed }) => [
                styles.saveBtn,
                { opacity: selIngredientId && quantity ? 1 : 0.5 },
                pressed && { opacity: 0.7 },
              ]}>
              <ThemedText type="default" style={styles.saveBtnText}>
                Agregar a la receta
              </ThemedText>
            </Pressable>
          </ThemedView>
        )}

        {ingredients.length === 0 && !showForm && (
          <ThemedText
            type="default"
            themeColor="textSecondary"
            style={{ textAlign: 'center', marginTop: Spacing.five }}>
            Sin ingredientes agregados
          </ThemedText>
        )}

        {ingredients.map((ri) => {
          const cost = calcItemCost(ri);
          const prices = getIngredientPrices(ri.ingredientId);
          const ing = state.ingredients.find((i) => i.id === ri.ingredientId);
          return (
            <ThemedView key={ri.id} type="backgroundElement" style={styles.ingredientCard}>
              <ThemedView style={styles.priceRow}>
                <ThemedText type="default" style={{ fontWeight: '600' }}>
                  {ing?.name ?? '?'}
                </ThemedText>
                <Pressable onPress={() => handleRemoveIngredient(ri.id)}>
                  <ThemedText type="small" style={{ color: '#ff4444' }}>
                    Quitar
                  </ThemedText>
                </Pressable>
              </ThemedView>
              <ThemedText type="small" themeColor="textSecondary">
                {ri.quantity} {UNIT_LABELS[ri.unit]}
                {ri.selectedPriceId
                  ? ` · Precio específico`
                  : prices.length > 0
                    ? ' · Mejor precio'
                    : ' · Sin precio'}
              </ThemedText>
              <ThemedText type="default" style={{ color: cost > 0 ? theme.text : '#ff4444' }}>
                ${cost.toFixed(2)}
              </ThemedText>
            </ThemedView>
          );
        })}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.four, gap: Spacing.three },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.three,
  },
  smallBtn: { paddingHorizontal: Spacing.two, paddingVertical: Spacing.half },
  form: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.one },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
    borderRadius: Spacing.two,
    padding: Spacing.two,
  },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.five,
  },
  saveBtn: {
    marginTop: Spacing.three,
    backgroundColor: '#3c87f7',
    padding: Spacing.three,
    borderRadius: Spacing.three,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: '600' },
  ingredientCard: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.one,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  costCard: {
    backgroundColor: '#3c87f7',
    padding: Spacing.four,
    borderRadius: Spacing.three,
    alignItems: 'center',
    gap: Spacing.one,
    marginTop: Spacing.three,
  },
});
