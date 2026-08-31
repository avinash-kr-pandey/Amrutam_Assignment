import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, ScrollView, SafeAreaView, ActivityIndicator, useWindowDimensions, DimensionValue } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { SearchBar, Chip, Card, LoadingState, EmptyState, Button } from '../../../components/DesignSystem';
import { getProductsList, Product } from '../data/mockProducts';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { addToCart, toggleWishlist } from '../slices/shopSlice';
import { useToast } from '../../../components/Toast';
import { ShopTabScreenProps } from '../../../navigation/types';
import { perfMonitor } from '../../../utils/perfMonitor';

type Props = ShopTabScreenProps;

const CATEGORIES_FILTER = [
  'All',
  'Hair Care',
  'Skin Care',
  'Immunity Boosters',
  'Ayurvedic Oils',
  'Wellness & Nutrition',
  'Digestion & Stomach',
  'Personal Care',
];

export const ProductListScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const { showToast } = useToast();
  const dispatch = useDispatch();
  const { width } = useWindowDimensions();

  const numColumns = useMemo(() => {
    return width > 768 ? 4 : width > 480 ? 3 : 2;
  }, [width]);

  const cardWidth = useMemo<DimensionValue>(() => {
    return `${(100 / numColumns) - 2}%`;
  }, [numColumns]);

  const wishlist = useSelector((state: RootState) => state.shop.wishlist);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [minRating, setMinRating] = useState<number | undefined>(undefined);
  const [sorting, setSorting] = useState<'price_asc' | 'price_desc' | 'rating' | 'default'>('default');

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [hasMore, setHasMore] = useState(true);

  // Debouncing search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // Reset pagination on filter or search changes
  useEffect(() => {
    setPage(1);
    setProducts([]);
    setHasMore(true);
  }, [debouncedSearch, selectedCat, minPrice, maxPrice, minRating, sorting]);

  const loadProducts = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);

    const monitorId = `load_products_page_${page}`;
    perfMonitor.startTimer(monitorId);

    const filters = {
      category: selectedCat === 'All' ? undefined : selectedCat,
      minPrice,
      maxPrice,
      minRating,
    };

    try {
      // Simulate chunk retrieval
      await new Promise((resolve) => setTimeout(resolve, 300));
      const res = getProductsList(page, 20, debouncedSearch, filters, sorting);

      setProducts((prev) => (page === 1 ? res.products : [...prev, ...res.products]));
      setHasMore(products.length + res.products.length < res.total);
      setPage((p) => p + 1);
    } catch (e) {
      // Fail silently
    } finally {
      setLoading(false);
      perfMonitor.stopTimer(monitorId, { search: debouncedSearch, page });
    }
  }, [page, loading, hasMore, debouncedSearch, selectedCat, minPrice, maxPrice, minRating, sorting, products.length]);

  useEffect(() => {
    if (products.length === 0 && page === 1) {
      loadProducts();
    }
  }, [products, page, loadProducts]);

  const handleAddToCart = (product: Product) => {
    if (!product.availability) {
      showToast('Product is currently out of stock', 'warning');
      return;
    }
    dispatch(addToCart(product));
    showToast(`${product.name} added to cart!`, 'success');
  };

  const handleToggleWishlist = (id: string) => {
    dispatch(toggleWishlist(id));
    const inWishlist = wishlist.includes(id);
    showToast(inWishlist ? 'Removed from wishlist' : 'Added to wishlist', 'info');
  };

  const renderProductItem = useCallback(({ item }: { item: Product }) => {
    const isWished = wishlist.includes(item.id);

    return (
      <Card style={[styles.card, { width: cardWidth }]} onPress={() => navigation.navigate('ProductDetails', { productId: item.id })}>
        <View style={styles.cardTop}>
          <View style={styles.productVisual}>
            <Text style={{ fontSize: 32 }}>🍃</Text>
            {!item.availability && (
              <View style={styles.outOfStockBadge}>
                <Text style={styles.outOfStockText}>OUT OF STOCK</Text>
              </View>
            )}
          </View>
          <TouchableOpacity
            style={styles.wishBtn}
            onPress={() => handleToggleWishlist(item.id)}
            accessibilityLabel="Toggle product wishlist state"
          >
            <Text style={{ fontSize: 18 }}>{isWished ? '❤️' : '🤍'}</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.prodName, { color: colors.text }]} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={[styles.prodCat, { color: colors.textSecondary }]}>{item.category}</Text>

        <View style={styles.ratingRow}>
          <Text style={{ color: colors.warning, fontSize: 12 }}>⭐ {item.rating}</Text>
          <Text style={[styles.tag, { color: colors.primary }]}>{item.tags[0]}</Text>
        </View>

        <View style={styles.priceRow}>
          <View style={styles.prices}>
            <Text style={[styles.price, { color: colors.text }]}>₹{item.price}</Text>
            {item.originalPrice > item.price && (
              <Text style={[styles.origPrice, { color: colors.textSecondary }]}>₹{item.originalPrice}</Text>
            )}
          </View>
          <TouchableOpacity
            disabled={!item.availability}
            style={[styles.addBtn, { backgroundColor: item.availability ? colors.primary : colors.border }]}
            onPress={() => handleAddToCart(item)}
            accessibilityLabel="Add to cart"
          >
            <Text style={styles.addBtnText}>+</Text>
          </TouchableOpacity>
        </View>
      </Card>
    );
  }, [colors, wishlist, navigation, cardWidth]);

  const handleEndReached = () => {
    if (!loading && hasMore) {
      loadProducts();
    }
  };

  const listEmptyComponent = useMemo(() => {
    if (loading && products.length === 0) {
      return <LoadingState />;
    }
    return <EmptyState title="No Products Found" message="Try searching for another product or adjusting filters." />;
  }, [loading, products.length]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Amrutam Shop</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Cart')}
            style={styles.cartIconContainer}
            accessibilityLabel="Navigate to cart"
          >
            <Text style={{ fontSize: 22 }}>🛒</Text>
          </TouchableOpacity>
        </View>

        <SearchBar value={search} onChangeText={setSearch} placeholder="Search health products..." />

        {/* Categories scroll */}
        <View style={{ height: 44, marginVertical: 4 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {CATEGORIES_FILTER.map((cat) => (
              <Chip key={cat} label={cat} selected={selectedCat === cat} onPress={() => setSelectedCat(cat)} />
            ))}
          </ScrollView>
        </View>

        {/* Filters and Sorting Row */}
        <View style={styles.composablesRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {/* Sorting toggles */}
            <TouchableOpacity
              style={[styles.smallFilterBtn, { borderColor: sorting === 'price_asc' ? colors.primary : colors.border }]}
              onPress={() => setSorting(sorting === 'price_asc' ? 'default' : 'price_asc')}
            >
              <Text style={[styles.smallFilterText, { color: sorting === 'price_asc' ? colors.primary : colors.text }]}>
                Price: Low to High
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.smallFilterBtn, { borderColor: sorting === 'price_desc' ? colors.primary : colors.border }]}
              onPress={() => setSorting(sorting === 'price_desc' ? 'default' : 'price_desc')}
            >
              <Text style={[styles.smallFilterText, { color: sorting === 'price_desc' ? colors.primary : colors.text }]}>
                Price: High to Low
              </Text>
            </TouchableOpacity>

            {/* Price under 500 filter */}
            <TouchableOpacity
              style={[styles.smallFilterBtn, { borderColor: maxPrice ? colors.primary : colors.border }]}
              onPress={() => setMaxPrice(maxPrice ? undefined : 500)}
            >
              <Text style={[styles.smallFilterText, { color: maxPrice ? colors.primary : colors.text }]}>
                Under ₹500
              </Text>
            </TouchableOpacity>

            {/* Rating filter */}
            <TouchableOpacity
              style={[styles.smallFilterBtn, { borderColor: minRating ? colors.primary : colors.border }]}
              onPress={() => setMinRating(minRating ? undefined : 4.5)}
            >
              <Text style={[styles.smallFilterText, { color: minRating ? colors.primary : colors.text }]}>
                4.5+ Rating
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        <FlatList
          data={products}
          renderItem={renderProductItem}
          keyExtractor={(item) => item.id}
          key={numColumns}
          numColumns={numColumns}
          columnWrapperStyle={styles.listRow}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={listEmptyComponent}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.4}
          ListFooterComponent={loading && products.length > 0 ? <ActivityIndicator size="small" color={colors.primary} style={{ margin: 16 }} /> : null}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  cartIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  composablesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  smallFilterBtn: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 8,
  },
  smallFilterText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listContainer: {
    paddingBottom: 24,
  },
  listRow: {
    justifyContent: 'space-between',
  },
  card: {
    marginBottom: 12,
    padding: 10,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  productVisual: {
    height: 100,
    width: '70%',
    backgroundColor: '#EAEAEA',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockBadge: {
    position: 'absolute',
    backgroundColor: 'rgba(239, 68, 68, 0.85)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  outOfStockText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: 'bold',
  },
  wishBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prodName: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 8,
    height: 36,
  },
  prodCat: {
    fontSize: 11,
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  tag: {
    fontSize: 10,
    fontWeight: 'bold',
    backgroundColor: '#E6F4EA',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  prices: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  origPrice: {
    fontSize: 11,
    textDecorationLine: 'line-through',
    marginLeft: 6,
  },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
