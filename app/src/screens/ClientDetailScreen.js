import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getClient, deleteClient, deleteTransaction } from '../services/api';

export default function ClientDetailScreen({ route, navigation }) {
  const { clientId } = route.params;
  const [client, setClient] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadClient = async () => {
    try {
      const data = await getClient(clientId);
      setClient(data);
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar el cliente');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadClient();
    }, [clientId])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadClient();
    setRefreshing(false);
  };

  const handleDelete = () => {
    Alert.alert(
      'Eliminar cliente',
      '¿Estás seguro? Se eliminarán todas sus transacciones.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteClient(clientId);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el cliente');
            }
          },
        },
      ]
    );
  };

  const handleDeleteTransaction = (transactionId) => {
    Alert.alert('Eliminar', '¿Eliminar esta transacción?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTransaction(transactionId);
            loadClient();
          } catch (error) {
            Alert.alert('Error', 'No se pudo eliminar');
          }
        },
      },
    ]);
  };

  const formatMoney = (amount) => '$' + Math.abs(amount).toFixed(2);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!client) {
    return (
      <View style={styles.loading}>
        <Text>Cargando...</Text>
      </View>
    );
  }

  const renderTransaction = ({ item }) => {
    const isPurchase = item.type === 'PURCHASE';
    return (
      <TouchableOpacity
        style={styles.transCard}
        onLongPress={() => handleDeleteTransaction(item.id)}
      >
        <View style={styles.transLeft}>
          <View
            style={[
              styles.transIcon,
              { backgroundColor: isPurchase ? '#FDECEA' : '#E8F5E9' },
            ]}
          >
            <Ionicons
              name={isPurchase ? 'cart' : 'cash'}
              size={20}
              color={isPurchase ? '#E74C3C' : '#27AE60'}
            />
          </View>
          <View>
            <Text style={styles.transType}>
              {isPurchase ? 'Compra' : 'Pago'}
            </Text>
            {item.description ? (
              <Text style={styles.transDesc}>{item.description}</Text>
            ) : null}
            <Text style={styles.transDate}>{formatDate(item.createdAt)}</Text>
          </View>
        </View>
        <Text
          style={[
            styles.transAmount,
            { color: isPurchase ? '#E74C3C' : '#27AE60' },
          ]}
        >
          {isPurchase ? '+' : '-'}{formatMoney(item.amount)}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{client.name}</Text>
        <TouchableOpacity onPress={handleDelete}>
          <Ionicons name="trash-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Balance Card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Saldo pendiente</Text>
        <Text
          style={[
            styles.balanceAmount,
            { color: client.balance > 0 ? '#E74C3C' : '#27AE60' },
          ]}
        >
          {client.balance > 0
            ? 'Debe '
            : client.balance < 0
            ? 'A favor '
            : ''}
          {formatMoney(client.balance)}
        </Text>
        {client.phone ? (
          <Text style={styles.phone}>Tel: {client.phone}</Text>
        ) : null}
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#E74C3C' }]}
          onPress={() =>
            navigation.navigate('AddTransaction', {
              clientId,
              type: 'PURCHASE',
              clientName: client.name,
            })
          }
        >
          <Ionicons name="cart" size={20} color="#fff" />
          <Text style={styles.actionText}>Agregar Compra</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#27AE60' }]}
          onPress={() =>
            navigation.navigate('AddTransaction', {
              clientId,
              type: 'PAYMENT',
              clientName: client.name,
            })
          }
        >
          <Ionicons name="cash" size={20} color="#fff" />
          <Text style={styles.actionText}>Registrar Pago</Text>
        </TouchableOpacity>
      </View>

      {/* Transactions list */}
      <Text style={styles.sectionTitle}>Movimientos</Text>
      <FlatList
        data={client.transactions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderTransaction}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Sin movimientos</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 15,
    backgroundColor: '#4A90D9',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  balanceCard: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  balanceLabel: { fontSize: 14, color: '#999' },
  balanceAmount: { fontSize: 32, fontWeight: 'bold', marginTop: 5 },
  phone: { fontSize: 14, color: '#999', marginTop: 8 },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  actionText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },
  transCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginVertical: 4,
    padding: 14,
    borderRadius: 10,
    elevation: 1,
  },
  transLeft: { flexDirection: 'row', alignItems: 'center' },
  transIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transType: { fontSize: 15, fontWeight: '600', color: '#333' },
  transDesc: { fontSize: 13, color: '#777', marginTop: 2 },
  transDate: { fontSize: 12, color: '#aaa', marginTop: 2 },
  transAmount: { fontSize: 17, fontWeight: 'bold' },
  empty: { alignItems: 'center', paddingTop: 30 },
  emptyText: { fontSize: 14, color: '#999' },
});
