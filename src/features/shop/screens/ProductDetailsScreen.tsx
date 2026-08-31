import React from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { Button, Card } from '../../../components/DesignSystem';
import { generateProduct } from '../data/mockProducts';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { addToCart, toggleWishlist } from '../slices/shopSlice';
import { useToast } from '../../../components/Toast';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { perfMonitor } from '../../../utils/perfMonitor';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetails'>;

export const ProductDetailsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { productId } = route.params;
  const { colors } = useTheme();
  const { showToast } = useToast();
  const dispatch = useDispatch();

  const wishlist = useSelector((state: RootState) => state.shop.wishlist);
  const isWished = wishlist.includes(productId);

  const idNum = parseInt(productId.replace('prod-', ''), 10) || 1;

  const product = React.useMemo(() => {
    perfMonitor.startTimer(`load_product_details_${productId}`);
    const prod = generateProduct(idNum);
    perfMonitor.stopTimer(`load_product_details_${productId}`);
    return prod;
  }, [idNum, productId]);

  const handleAddToCart = () => {
    if (!product.availability) {
      showToast('Product is currently out of stock', 'warning');
      return;
    }
    dispatch(addToCart(product));
    showToast(`${product.name} added to cart!`, 'success');
  };

  const handleToggleWishlist = () => {
    dispatch(toggleWishlist(product.id));
    showToast(isWished ? 'Removed from wishlist' : 'Added to wishlist', 'info');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.visualCard}>
          <Text style={{ fontSize: 90 }}>🍃</Text>
          {!product.availability && (
            <View style={styles.outOfStockOverlay}>
              <Text style={styles.outOfStockText}>OUT OF STOCK</Text>
            </View>
          )}
        </View>

        <Card style={styles.infoCard}>
          <View style={styles.titleRow}>
            <Text style={[styles.name, { color: colors.text }]}>{product.name}</Text>
            <TouchableOpacity onPress={handleToggleWishlist} style={styles.wishIconBtn}>
              <Text style={{ fontSize: 24 }}>{isWished ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.category, { color: colors.primary }]}>{product.category}</Text>

          <View style={styles.ratingPriceRow}>
            <View style={styles.priceContainer}>
              <Text style={[styles.price, { color: colors.text }]}>₹{product.price}</Text>
              {product.originalPrice > product.price && (
                <Text style={[styles.origPrice, { color: colors.textSecondary }]}>₹{product.originalPrice}</Text>
              )}
            </View>
            <Text style={[styles.rating, { color: colors.warning }]}>⭐ {product.rating}</Text>
          </View>

          <View style={styles.tagContainer}>
            {product.tags.map((t) => (
              <View key={t} style={[styles.tagBadge, { backgroundColor: colors.primaryLight }]}>
                <Text style={[styles.tagText, { color: colors.primary }]}>{t}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Card style={styles.infoCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Description</Text>
          <Text style={[styles.desc, { color: colors.textSecondary }]}>{product.description}</Text>
        </Card>

        <Card style={styles.infoCard}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Ayurvedic Benefits</Text>
          <Text style={[styles.benefitText, { color: colors.textSecondary }]}>
            • 100% natural organic formula without synthetic additives.{"\n"}
            • Handcrafted based on traditional Ashtanga Hridaya scripts.{"\n"}
            • Formulated to balance Doshas and support cellular rejuvenation.
          </Text>
        </Card>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <Button
          title={product.availability ? 'Add to Cart' : 'Out of Stock'}
          onPress={handleAddToCart}
          disabled={!product.availability}
          accessibilityLabel="Proceed to add product to cart"
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  visualCard: {
    height: 220,
    backgroundColor: '#EAEAEA',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  outOfStockOverlay: {
    position: 'absolute',
    backgroundColor: 'rgba(239, 68, 68, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  outOfStockText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  infoCard: {
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 12,
  },
  wishIconBtn: {
    padding: 4,
  },
  category: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  ratingPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  origPrice: {
    fontSize: 14,
    textDecorationLine: 'line-through',
    marginLeft: 8,
    marginBottom: 2,
  },
  rating: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 14,
  },
  tagBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  desc: {
    fontSize: 14,
    lineHeight: 20,
  },
  benefitText: {
    fontSize: 13,
    lineHeight: 20,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
  },
});
