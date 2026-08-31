import React from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, SafeAreaView } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { Button, Card, EmptyState } from '../../../components/DesignSystem';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { updateQuantity, removeFromCart, selectCartSubtotal, selectCartTotal } from '../slices/shopSlice';
import { useToast } from '../../../components/Toast';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Cart'>;

export const CartScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const { showToast } = useToast();
  const dispatch = useDispatch();

  const cart = useSelector((state: RootState) => state.shop.cart);
  const subtotal = useSelector(selectCartSubtotal);
  const total = useSelector(selectCartTotal);

  const handleUpdateQty = (productId: string, delta: number) => {
    dispatch(updateQuantity({ productId, delta }));
  };

  const handleRemoveItem = (productId: string, name: string) => {
    dispatch(removeFromCart(productId));
    showToast(`${name} removed from cart`, 'info');
  };

  const renderCartItem = ({ item }: { item: typeof cart[0] }) => {
    const { product, quantity } = item;

    return (
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.visualPlaceholder}>
            <Text style={{ fontSize: 24 }}>🍃</Text>
          </View>
          <View style={styles.itemInfo}>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
              {product.name}
            </Text>
            <Text style={[styles.price, { color: colors.primary }]}>₹{product.price} each</Text>
          </View>
          <TouchableOpacity
            onPress={() => handleRemoveItem(product.id, product.name)}
            accessibilityLabel="Remove item from cart"
          >
            <Text style={{ fontSize: 16, color: colors.error, padding: 4 }}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardActionRow}>
          <View style={[styles.qtyControl, { borderColor: colors.border }]}>
            <TouchableOpacity
              onPress={() => handleUpdateQty(product.id, -1)}
              style={styles.qtyBtn}
              accessibilityLabel="Decrease quantity"
            >
              <Text style={{ color: colors.text, fontSize: 18 }}>-</Text>
            </TouchableOpacity>
            <Text style={[styles.qtyText, { color: colors.text }]}>{quantity}</Text>
            <TouchableOpacity
              onPress={() => handleUpdateQty(product.id, 1)}
              style={styles.qtyBtn}
              accessibilityLabel="Increase quantity"
            >
              <Text style={{ color: colors.text, fontSize: 18 }}>+</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.itemSubtotal, { color: colors.text }]}>₹{product.price * quantity}</Text>
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>Shopping Cart</Text>

        <FlatList
          data={cart}
          renderItem={renderCartItem}
          keyExtractor={(item) => item.product.id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <EmptyState
              title="Your Cart is Empty"
              message="Add health remedies, supplements and organic personal care items from the Amrutam Shop."
            />
          }
        />
      </View>

      {cart.length > 0 && (
        <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Subtotal</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>₹{subtotal}</Text>
          </View>
          {subtotal > 1000 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.success }]}>10% Bulk Discount</Text>
              <Text style={[styles.summaryValue, { color: colors.success }]}>-₹{Math.floor(subtotal * 0.1)}</Text>
            </View>
          )}
          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Total Estimate</Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>₹{total}</Text>
          </View>
          <Button title="Proceed to Checkout" onPress={() => navigation.navigate('Checkout')} style={styles.checkoutBtn} />
        </View>
      )}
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
  title: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 16,
  },
  listContainer: {
    paddingBottom: 24,
  },
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  visualPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 6,
    backgroundColor: '#EAEAEA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 10,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
  },
  price: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  cardActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 6,
    overflow: 'hidden',
  },
  qtyBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  qtyText: {
    fontSize: 14,
    fontWeight: 'bold',
    paddingHorizontal: 12,
  },
  itemSubtotal: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 13,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 4,
  },
  checkoutBtn: {
    marginTop: 16,
  },
});
