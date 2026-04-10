import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { addPurchase, addPayment, getProducts } from '../services/api';

export default function AddTransactionScreen({ route, navigation }) {
  const { clientId, type, clientName } = route.params;
  const isPurchase = type === 'PURCHASE';

  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  // Productos (solo para compras)
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [mode, setMode] = useState(isPurchase ? 'products' : 'manual');

  useEffect(() => {
    if (isPurchase) {
      getProducts().then(setProducts).catch(() => {});
    }
  }, []);

  const groupedProducts = products.reduce((acc, p) => {
    if (!acc[p.category]) acc[p.category] = [];
    acc[p.category].push(p);
    return acc;
  }, {});

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        return prev.map((c) =>
          c.product.id === product.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === productId);
      if (existing && existing.qty > 1) {
        return prev.map((c) =>
          c.product.id === productId ? { ...c, qty: c.qty - 1 } : c
        );
      }
      return prev.filter((c) => c.product.id !== productId);
    });
  };

  const cartTotal = cart.reduce((sum, c) => sum + c.product.price * c.qty, 0);
  const cartDescription = cart.map((c) => `${c.qty}x ${c.product.name}`).join(', ');
  const formatMoney = (n) => '$' + n.toLocaleString('es-AR');

  const handleSave = async () => {
    let finalAmount;
    let finalDescription;

    if (isPurchase && mode === 'products') {
      if (cart.length === 0) {
        Alert.alert('Error', 'Agregá al menos un producto');
        return;
      }
      finalAmount = cartTotal;
      finalDescription = cartDescription;
    } else {
      finalAmount = parseFloat(amount);
      if (!amount || isNaN(finalAmount) || finalAmount <= 0) {
        Alert.alert('Error', 'Ingresa un monto válido mayor a 0');
        return;
      }
      finalDescription = description.trim() || undefined;
    }

    setLoading(true);
    try {
      const data = {
        clientId,
        amount: finalAmount,
        description: finalDescription,
      };

      if (isPurchase) {
        await addPurchase(data);
      } else {
        await addPayment(data);
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'No se pudo registrar la operación');
    } finally {
      setLoading(false);
    }
  };

  const getCartQty = (productId) => {
    const item = cart.find((c) => c.product.id === productId);
    return item ? item.qty : 0;
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={[
          styles.header,
          { backgroundColor: isPurchase ? '#E74C3C' : '#27AE60' },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isPurchase ? 'Nueva Compra' : 'Registrar Pago'}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.clientInfo}>
        <Ionicons name="person" size={18} color="#4A90D9" />
        <Text style={styles.clientName}>{clientName}</Text>
      </View>

      {/* Mode toggle (solo para compras) */}
      {isPurchase && (
        <View style={styles.modeToggle}>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 'products' && styles.modeBtnActive]}
            onPress={() => setMode('products')}
          >
            <Ionicons name="grid" size={16} color={mode === 'products' ? '#fff' : '#666'} />
            <Text style={[styles.modeBtnText, mode === 'products' && styles.modeBtnTextActive]}>
              Productos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 'manual' && styles.modeBtnActive]}
            onPress={() => setMode('manual')}
          >
            <Ionicons name="create" size={16} color={mode === 'manual' ? '#fff' : '#666'} />
            <Text style={[styles.modeBtnText, mode === 'manual' && styles.modeBtnTextActive]}>
              Monto libre
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Mode: Products */}
      {isPurchase && mode === 'products' ? (
        <View style={{ flex: 1 }}>
          {cart.length > 0 && (
            <View style={styles.cartSummary}>
              <View style={styles.cartHeader}>
                <Text style={styles.cartTitle}>
                  Carrito ({cart.reduce((s, c) => s + c.qty, 0)} items)
                </Text>
                <Text style={styles.cartTotal}>{formatMoney(cartTotal)}</Text>
              </View>
              {cart.map((c) => (
                <View key={c.product.id} style={styles.cartItem}>
                  <Text style={styles.cartItemText}>{c.qty}x {c.product.name}</Text>
                  <Text style={styles.cartItemPrice}>{formatMoney(c.product.price * c.qty)}</Text>
                </View>
              ))}
            </View>
          )}
          <ScrollView style={{ flex: 1 }}>
            {Object.entries(groupedProducts).map(([category, items]) => (
              <View key={category}>
                <Text style={styles.categoryTitle}>{category}</Text>
                {items.map((product) => {
                  const qty = getCartQty(product.id);
                  return (
                    <View key={product.id} style={styles.productRow}>
                      <TouchableOpacity
                        style={styles.productInfo}
                        onPress={() => addToCart(product)}
                      >
                        <Text style={styles.productName}>{product.name}</Text>
                        <Text style={styles.productPrice}>{formatMoney(product.price)}</Text>
                      </TouchableOpacity>
                      {qty > 0 && (
                        <View style={styles.qtyControls}>
                          <TouchableOpacity style={styles.qtyBtn} onPress={() => removeFromCart(product.id)}>
                            <Ionicons name="remove" size={18} color="#E74C3C" />
                          </TouchableOpacity>
                          <Text style={styles.qtyText}>{qty}</Text>
                          <TouchableOpacity style={styles.qtyBtn} onPress={() => addToCart(product)}>
                            <Ionicons name="add" size={18} color="#27AE60" />
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            ))}
            <View style={{ height: 100 }} />
          </ScrollView>
        </View>
      ) : (
        /* Mode: Manual */
        <View style={styles.form}>
          <Text style={styles.label}>Monto *</Text>
          <View style={styles.amountContainer}>
            <Text style={styles.currency}>$</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0.00"
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              autoFocus={!isPurchase || mode === 'manual'}
            />
          </View>
          <Text style={styles.label}>Descripción</Text>
          <TextInput
            style={styles.input}
            placeholder={isPurchase ? 'Ej: Compra de arroz, aceite...' : 'Ej: Pago en efectivo'}
            value={description}
            onChangeText={setDescription}
            multiline
          />
        </View>
      )}

      {/* Save button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.saveBtn,
            { backgroundColor: isPurchase ? '#E74C3C' : '#27AE60' },
            loading && styles.saveBtnDisabled,
          ]}
          onPress={handleSave}
          disabled={loading}
        >
          <Ionicons name={isPurchase ? 'cart' : 'cash'} size={20} color="#fff" />
          <Text style={styles.saveBtnText}>
            {loading
              ? 'Guardando...'
              : isPurchase && mode === 'products'
              ? `Registrar Compra ${cartTotal > 0 ? formatMoney(cartTotal) : ''}`
              : isPurchase
              ? 'Registrar Compra'
              : 'Registrar Pago'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 15,
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  clientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 15,
    padding: 12,
    borderRadius: 10,
    gap: 8,
  },
  clientName: { fontSize: 16, fontWeight: '600', color: '#333' },
  modeToggle: {
    flexDirection: 'row',
    marginHorizontal: 15,
    marginTop: 10,
    backgroundColor: '#E8E8E8',
    borderRadius: 10,
    padding: 3,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  modeBtnActive: { backgroundColor: '#4A90D9' },
  modeBtnText: { fontSize: 14, fontWeight: '600', color: '#666' },
  modeBtnTextActive: { color: '#fff' },
  cartSummary: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 10,
    padding: 12,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#E74C3C',
  },
  cartHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  cartTitle: { fontSize: 14, fontWeight: '700', color: '#333' },
  cartTotal: { fontSize: 16, fontWeight: 'bold', color: '#E74C3C' },
  cartItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 },
  cartItemText: { fontSize: 13, color: '#666' },
  cartItemPrice: { fontSize: 13, color: '#666' },
  categoryTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4A90D9',
    marginHorizontal: 20,
    marginTop: 15,
    marginBottom: 6,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginVertical: 3,
    padding: 12,
    borderRadius: 10,
  },
  productInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productName: { fontSize: 15, color: '#333', fontWeight: '500' },
  productPrice: { fontSize: 15, color: '#555', fontWeight: '600' },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    paddingHorizontal: 4,
  },
  qtyBtn: { padding: 6 },
  qtyText: { fontSize: 16, fontWeight: 'bold', marginHorizontal: 8, color: '#333' },
  form: { padding: 20 },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
    marginTop: 15,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  currency: { fontSize: 24, fontWeight: 'bold', color: '#333', marginRight: 5 },
  amountInput: { flex: 1, fontSize: 24, fontWeight: 'bold', paddingVertical: 14 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  footer: { padding: 15, paddingBottom: 30 },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
});
