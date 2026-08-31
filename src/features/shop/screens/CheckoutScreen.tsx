import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, SafeAreaView } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { Button, Card } from '../../../components/DesignSystem';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { clearCart, selectCartSubtotal, selectCartTotal } from '../slices/shopSlice';
import { useToast } from '../../../components/Toast';
import { simulateApiCall } from '../../../api/client';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

export const CheckoutScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const { showToast } = useToast();
  const dispatch = useDispatch();

  const cart = useSelector((state: RootState) => state.shop.cart);
  const subtotal = useSelector(selectCartSubtotal);
  const total = useSelector(selectCartTotal);

  const [loading, setLoading] = useState(false);

  const handlePlaceOrder = async () => {
    setLoading(true);
    const response = await simulateApiCall('place-order', () => {
      return { success: true };
    });
    setLoading(false);

    if (response.status === 200 && response.data?.success) {
      dispatch(clearCart());
      showToast('Order placed successfully!', 'success');
      navigation.popToTop();
    } else {
      showToast(response.error || 'Failed to place order. Try again.', 'error');
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>Checkout Summary</Text>

        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Order Details</Text>
          <FlatList
            data={cart}
            keyExtractor={(item) => item.product.id}
            renderItem={({ item }) => (
              <View style={styles.itemRow}>
                <Text style={[styles.itemText, { color: colors.text }]} numberOfLines={1}>
                  {item.product.name} (x{item.quantity})
                </Text>
                <Text style={[styles.itemPrice, { color: colors.text }]}>
                  ₹{item.product.price * item.quantity}
                </Text>
              </View>
            )}
            ItemSeparatorComponent={() => <View style={[styles.separator, { backgroundColor: colors.border }]} />}
          />
        </Card>

        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Billing Details</Text>
          <View style={styles.billingRow}>
            <Text style={{ color: colors.textSecondary }}>Subtotal</Text>
            <Text style={{ color: colors.text, fontWeight: '600' }}>₹{subtotal}</Text>
          </View>
          {subtotal > 1000 && (
            <View style={styles.billingRow}>
              <Text style={{ color: colors.success }}>10% Bulk Discount</Text>
              <Text style={{ color: colors.success, fontWeight: '600' }}>-₹{Math.floor(subtotal * 0.1)}</Text>
            </View>
          )}
          <View style={styles.billingRow}>
            <Text style={{ color: colors.textSecondary }}>Estimated Shipping</Text>
            <Text style={{ color: colors.text, fontWeight: '600' }}>
              {subtotal > 500 ? 'FREE' : '₹50'}
            </Text>
          </View>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <View style={styles.billingRow}>
            <Text style={{ color: colors.text, fontWeight: 'bold', fontSize: 16 }}>Grand Total</Text>
            <Text style={{ color: colors.primary, fontWeight: 'bold', fontSize: 18 }}>₹{total}</Text>
          </View>
        </Card>
      </View>

      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <Button
          title={loading ? 'Processing...' : 'Place Order'}
          onPress={handlePlaceOrder}
          loading={loading}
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
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  card: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  itemText: {
    fontSize: 13,
    flex: 1,
    marginRight: 12,
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '600',
  },
  separator: {
    height: 1,
    marginVertical: 4,
  },
  billingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
});
