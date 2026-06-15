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
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useStore } from '@/store/StoreContext';
import { useTheme } from '@/hooks/use-theme';
import { UNIT_LABELS, genId, type Unit, type Price, UNITS } from '@/types';

export default function IngredientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const ingredient = state.ingredients.find((i) => i.id === id);
  const prices = state.prices.filter((p) => p.ingredientId === id);

  const [showForm, setShowForm] = useState(false);
  const [cost, setCost] = useState('');
  const [amount, setAmount] = useState('');
  const [unit, setUnit] = useState<Unit>(ingredient?.defaultUnit ?? 'g');
  const [supplier, setSupplier] = useState('');
  const [notes, setNotes] = useState('');

  if (!ingredient) {
    return (
      <ThemedView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ThemedText type="default">Ingrediente no encontrado</ThemedText>
      </ThemedView>
    );
  }

  const handleAddPrice = () => {
    const costNum = parseFloat(cost);
    const amountNum = parseFloat(amount);
    if (isNaN(costNum) || isNaN(amountNum) || costNum <= 0 || amountNum <= 0) return;
    dispatch({
      type: 'ADD_PRICE',
      payload: {
        id: genId(),
        ingredientId: id,
        cost: costNum,
        amount: amountNum,
        unit,
        supplier: supplier.trim(),
        notes: notes.trim(),
        createdAt: Date.now(),
      },
    });
    setCost('');
    setAmount('');
    setSupplier('');
    setNotes('');
    setShowForm(false);
  };

  const handleDeletePrice = (priceId: string) => {
    Alert.alert('Eliminar precio', '¿Estás seguro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => dispatch({ type: 'DELETE_PRICE', payload: priceId }),
      },
    ]);
  };

  const handleDeleteIngredient = () => {
    Alert.alert('Eliminar ingrediente', '¿Estás seguro? Se eliminarán todos sus precios.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          dispatch({ type: 'DELETE_INGREDIENT', payload: id });
          router.back();
        },
      },
    ]);
  };

  const costPerUnit = (p: Price) => {
    if (p.unit === 'unidad') return (p.cost / p.amount).toFixed(2);
    const pu = ['g', 'kg'].includes(p.unit) ? 'g' : ['ml', 'l'].includes(p.unit) ? 'ml' : p.unit;
    return `$${(p.cost / p.amount).toFixed(2)}/${pu === 'g' ? '100g' : pu === 'ml' ? '100ml' : pu}`;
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
      <ThemedView style={[styles.container, { paddingTop: insets.top + Spacing.three }]}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">{ingredient.name}</ThemedText>
          <Pressable onPress={handleDeleteIngredient}>
            <ThemedText type="small" style={{ color: '#ff4444' }}>
              Eliminar
            </ThemedText>
          </Pressable>
        </ThemedView>
        <ThemedText type="small" themeColor="textSecondary">
          {ingredient.category} · {UNIT_LABELS[ingredient.defaultUnit]}
        </ThemedText>

        <ThemedView style={styles.sectionHeader}>
          <ThemedText type="subtitle">Precios</ThemedText>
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
            <ThemedText type="default">Costo ($)</ThemedText>
            <TextInput
              style={inputStyle}
              value={cost}
              onChangeText={setCost}
              keyboardType="decimal-pad"
              placeholder="Ej: 120"
              placeholderTextColor={theme.textSecondary}
            />
            <ThemedText type="default" style={{ marginTop: Spacing.two }}>Cantidad</ThemedText>
            <TextInput
              style={inputStyle}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="Ej: 1"
              placeholderTextColor={theme.textSecondary}
            />
            <ThemedText type="default" style={{ marginTop: Spacing.two }}>Unidad</ThemedText>
            <ThemedView type="backgroundSelected" style={styles.chips}>
              {UNITS.map((u) => (
                <Pressable
                  key={u}
                  onPress={() => setUnit(u)}
                  style={[styles.chip, { backgroundColor: unit === u ? '#3c87f7' : theme.backgroundElement }]}>
                  <ThemedText type="small" style={{ color: unit === u ? '#fff' : theme.text }}>
                    {UNIT_LABELS[u]}
                  </ThemedText>
                </Pressable>
              ))}
            </ThemedView>
            <ThemedText type="default" style={{ marginTop: Spacing.two }}>Proveedor</ThemedText>
            <TextInput
              style={inputStyle}
              value={supplier}
              onChangeText={setSupplier}
              placeholder="Opcional"
              placeholderTextColor={theme.textSecondary}
            />
            <ThemedText type="default" style={{ marginTop: Spacing.two }}>Notas</ThemedText>
            <TextInput
              style={inputStyle}
              value={notes}
              onChangeText={setNotes}
              placeholder="Opcional"
              placeholderTextColor={theme.textSecondary}
            />
            <Pressable
              onPress={handleAddPrice}
              style={({ pressed }) => [
                styles.saveBtn,
                { opacity: cost && amount ? 1 : 0.5 },
                pressed && { opacity: 0.7 },
              ]}>
              <ThemedText type="default" style={styles.saveBtnText}>
                Guardar precio
              </ThemedText>
            </Pressable>
          </ThemedView>
        )}

        {prices.length === 0 && !showForm && (
          <ThemedText type="default" themeColor="textSecondary" style={{ textAlign: 'center', marginTop: Spacing.five }}>
            Sin precios registrados
          </ThemedText>
        )}

        {prices.map((p) => (
          <ThemedView key={p.id} type="backgroundElement" style={styles.priceCard}>
            <ThemedView style={styles.priceRow}>
              <ThemedText type="default" style={{ fontWeight: '600' }}>
                ${p.cost.toFixed(2)}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {p.amount} {UNIT_LABELS[p.unit]}
              </ThemedText>
            </ThemedView>
            <ThemedView style={styles.priceRow}>
              <ThemedText type="small" themeColor="textSecondary">
                {costPerUnit(p)}
              </ThemedText>
              {p.supplier ? (
                <ThemedText type="small" themeColor="textSecondary">
                  {p.supplier}
                </ThemedText>
              ) : null}
            </ThemedView>
            {p.notes ? (
              <ThemedText type="small" themeColor="textSecondary">
                {p.notes}
              </ThemedText>
            ) : null}
            <Pressable onPress={() => handleDeletePrice(p.id)} style={{ alignSelf: 'flex-end' }}>
              <ThemedText type="small" style={{ color: '#ff4444' }}>
                Eliminar
              </ThemedText>
            </Pressable>
          </ThemedView>
        ))}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.four, gap: Spacing.three },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.three },
  smallBtn: { paddingHorizontal: Spacing.two, paddingVertical: Spacing.half },
  form: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.one },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one, borderRadius: Spacing.two, padding: Spacing.two },
  chip: { paddingHorizontal: Spacing.three, paddingVertical: Spacing.one, borderRadius: Spacing.five },
  saveBtn: { marginTop: Spacing.three, backgroundColor: '#3c87f7', padding: Spacing.three, borderRadius: Spacing.three, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '600' },
  priceCard: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.one },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
