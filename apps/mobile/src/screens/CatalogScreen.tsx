import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import ProductCard from '../components/ProductCard';
import Screen from '../components/ui/Screen';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import { apiClient, Product } from '../api';
import { theme } from '../theme';
import { parsePrice } from '../utils/format';
import type { RootStackParamList } from '../navigation/types';

type CatalogNavigation = NativeStackNavigationProp<RootStackParamList, 'Catalog'>;

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name';

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'featured', label: 'Featured' },
  { key: 'price-asc', label: 'Price ↑' },
  { key: 'price-desc', label: 'Price ↓' },
  { key: 'name', label: 'Name A–Z' },
];

const GRID_HORIZONTAL_PADDING = theme.spacing.md;

export default function CatalogScreen() {
  const navigation = useNavigation<CatalogNavigation>();
  const { width } = useWindowDimensions();
  const numColumns = width >= 700 ? 3 : 2;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sortIndex, setSortIndex] = useState(0);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setError(null);
      const data = await apiClient.getProducts();
      setProducts(data);
    } catch (err) {
      setError('Failed to load products');
      console.error('Error loading products:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  const cycleSort = () => {
    setSortIndex((i) => (i + 1) % SORT_OPTIONS.length);
  };

  const sort = SORT_OPTIONS[sortIndex].key;

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category)))],
    [products],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = products.filter((p) => {
      const matchesCategory = category === 'All' || p.category === category;
      const matchesQuery =
        q === '' ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });

    switch (sort) {
      case 'price-asc':
        return [...base].sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
      case 'price-desc':
        return [...base].sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
      case 'name':
        return [...base].sort((a, b) => a.name.localeCompare(b.name));
      default:
        return base;
    }
  }, [products, query, category, sort]);

  const cardWidth = useMemo(
    () => (width - GRID_HORIZONTAL_PADDING * 2 - theme.spacing.sm * (numColumns - 1)) / numColumns,
    [width, numColumns],
  );

  if (loading) {
    return <SkeletonGrid numColumns={numColumns} />;
  }

  if (error) {
    return (
      <Screen edges={['top']}>
        <ErrorState
          title="Failed to load products"
          subtitle="Check your connection and try again."
          onRetry={() => {
            setLoading(true);
            loadProducts();
          }}
        />
      </Screen>
    );
  }

  const header = (
    <View style={styles.header}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={theme.colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Search products"
          placeholderTextColor={theme.colors.textMuted}
          accessibilityLabel="Search products"
        />
      </View>
      <View style={styles.chipRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}
        >
          {categories.map((c) => (
            <Chip
              key={c}
              label={c}
              active={category === c}
              onPress={() => setCategory(c)}
            />
          ))}
        </ScrollView>
      </View>
      <View style={styles.sortRow}>
        <Text style={styles.sortLabel}>Sort</Text>
        <TouchableOpacity
          style={styles.sortButton}
          onPress={cycleSort}
          accessibilityRole="button"
        >
          <Text style={styles.sortButtonText}>{SORT_OPTIONS[sortIndex].label}</Text>
          <Ionicons name="chevron-down" size={14} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Screen edges={['top']}>
      <FlatList
        testID="catalog-list"
        key={numColumns}
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            style={{ width: cardWidth }}
            onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
          />
        )}
        ListHeaderComponent={header}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="pricetags-outline"
            title="No products found"
            subtitle="Try a different search or category."
          />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </Screen>
  );
}

interface ChipProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

function Chip({ label, active, onPress }: ChipProps) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
      testID={`chip-${label}`}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

function SkeletonGrid({ numColumns }: { numColumns: number }) {
  const { width } = useWindowDimensions();
  const cardWidth =
    (width - GRID_HORIZONTAL_PADDING * 2 - theme.spacing.sm * (numColumns - 1)) / numColumns;

  return (
    <Screen edges={['top']}>
      <View style={styles.skeletonHeader}>
        <Skeleton width="100%" height={44} borderRadius={theme.radii.md} />
      </View>
      <View style={styles.listContent}>
        {Array.from({ length: 4 }).map((_, i) => (
          <View key={i} style={styles.row}>
            {Array.from({ length: numColumns }).map((__, j) => (
              <View key={j} style={{ width: cardWidth }}>
                <Skeleton width="100%" height={cardWidth} borderRadius={theme.radii.lg} />
                <Skeleton width="100%" height={14} style={styles.skeletonLine} />
              </View>
            ))}
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: GRID_HORIZONTAL_PADDING,
    flexGrow: 1,
  },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  separator: {
    height: theme.spacing.sm,
  },
  header: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.md,
    paddingHorizontal: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    color: theme.colors.textPrimary,
    ...theme.typography.bodySmall,
  },
  chipRow: {
    marginHorizontal: -GRID_HORIZONTAL_PADDING,
  },
  chipScroll: {
    paddingHorizontal: GRID_HORIZONTAL_PADDING,
    gap: theme.spacing.xs,
  },
  chip: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 6,
    borderRadius: theme.radii.round,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  chipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  chipText: {
    ...theme.typography.bodySmall,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  chipTextActive: {
    color: theme.colors.white,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: theme.spacing.xs,
  },
  sortLabel: {
    ...theme.typography.caption,
    color: theme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: theme.spacing.xs,
  },
  sortButtonText: {
    ...theme.typography.bodySmall,
    color: theme.colors.primary,
    fontWeight: '700',
  },
  skeletonHeader: {
    padding: GRID_HORIZONTAL_PADDING,
    paddingBottom: 0,
  },
  skeletonLine: {
    marginTop: theme.spacing.sm,
  },
});
