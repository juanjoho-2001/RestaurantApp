import React, { useState, useCallback } from "react";
import {
    View, Text, FlatList, StyleSheet, SafeAreaView,
    TouchableOpacity, Image, Alert
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";

export default function OrdersScreen() {

    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);

    useFocusEffect(
        useCallback(() => {
            loadOrders();
        }, [])
    );

    const loadOrders = async () => {
        try {
            const data = await AsyncStorage.getItem('orders');
            if (data) {
                const parsed = JSON.parse(data);
                setOrders([...parsed].reverse());
            } else {
                setOrders([]);
            }
        } catch (error) {
            console.log("Error loading orders", error);
        }
    };

    const deleteOrder = async (orderId) => {
        Alert.alert(
            "Eliminar pedido",
            "¿Estás seguro de que quieres eliminar este pedido?",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Eliminar", style: "destructive",
                    onPress: async () => {
                        try {
                            const data = await AsyncStorage.getItem('orders');
                            const parsed = data ? JSON.parse(data) : [];
                            const updated = parsed.filter(o => o.id !== orderId);
                            await AsyncStorage.setItem('orders', JSON.stringify(updated));
                            setOrders([...updated].reverse());
                            setSelectedOrder(null);
                        } catch (error) {
                            console.log("Error deleting order", error);
                        }
                    }
                }
            ]
        );
    };

    // Vista de detalle de un pedido
    if (selectedOrder) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.headerBar}>
                    <Text style={styles.headerTitle}>Detalle del Pedido</Text>
                </View>

                <View style={styles.detailCard}>
                    <Text style={styles.detailDate}> {selectedOrder.date}</Text>
                    <Text style={styles.detailStatus}>{selectedOrder.status}</Text>
                    <Text style={styles.detailTotal}>
                        Total: $ {Number(selectedOrder.total).toFixed(2)} MXN
                    </Text>
                </View>

                <FlatList
                    data={selectedOrder.items || []}
                    keyExtractor={(item) => item.idMeal.toString()}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    renderItem={({ item }) => (
                        <View style={styles.itemCard}>
                            <Image source={{ uri: item.strMealThumb }} style={styles.image} />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.itemName} numberOfLines={2}>{item.strMeal}</Text>
                                <Text style={styles.itemQty}>Cantidad: {item.qty}</Text>
                                <Text style={styles.itemPrice}>$ {item.price} MXN</Text>
                            </View>
                        </View>
                    )}
                />

                <View style={styles.detailButtons}>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => setSelectedOrder(null)}
                    >
                        <Text style={styles.backBtnText}>← Volver a pedidos</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.deleteBtn}
                        onPress={() => deleteOrder(selectedOrder.id)}
                    >
                        <Text style={styles.deleteBtnText}>🗑 Eliminar</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // Vista principal: lista de pedidos
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.headerBar}>
                <Text style={styles.headerTitle}>🧾 Mis Pedidos</Text>
            </View>

            {orders.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyIcon}>🍜</Text>
                    <Text style={styles.emptyText}>No tienes pedidos aún</Text>
                    <Text style={styles.emptySubText}>Haz tu primer pedido desde el menú</Text>
                </View>
            ) : (
                <FlatList
                    data={orders}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={{ padding: 12 }}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.card}
                            onPress={() => setSelectedOrder(item)}
                        >
                            <View style={styles.cardHeader}>
                                <Text style={styles.orderDate}>{item.date}</Text>
                                <Text style={styles.orderStatus}>{item.status}</Text>
                            </View>

                            <View style={styles.cardBody}>
                                <Text style={styles.cardTotal}>
                                    $ {Number(item.total).toFixed(2)} MXN
                                </Text>
                                <Text style={styles.cardItems}>
                                    {item.totalItems} platillo{item.totalItems !== 1 ? 's' : ''}
                                </Text>
                            </View>

                            <Text style={styles.seeDetail}>Ver detalle →</Text>
                        </TouchableOpacity>
                    )}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f1ec',
    },
    headerBar: {
        backgroundColor: '#e8612c',
        paddingTop: 40,
        paddingVertical: 10,
        paddingHorizontal: 16,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#fff',
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyIcon: {
        fontSize: 60,
        marginBottom: 16,
    },
    emptyText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    emptySubText: {
        fontSize: 14,
        color: '#888',
        marginTop: 6,
    },
    card: {
        backgroundColor: '#fff',
        padding: 16,
        marginBottom: 10,
        borderRadius: 14,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    orderDate: {
        fontSize: 12,
        color: '#888',
    },
    orderStatus: {
        fontSize: 12,
        color: '#e8612c',
        fontWeight: 'bold',
    },
    cardBody: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardTotal: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#222',
    },
    cardItems: {
        fontSize: 14,
        color: '#888',
    },
    seeDetail: {
        color: '#e8612c',
        fontSize: 13,
        fontWeight: '600',
        marginTop: 8,
    },
    // Detalle
    detailCard: {
        backgroundColor: '#fff',
        margin: 12,
        padding: 16,
        borderRadius: 14,
        elevation: 2,
    },
    detailDate: {
        fontSize: 14,
        color: '#888',
        marginBottom: 4,
    },
    detailStatus: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#e8612c',
        marginBottom: 6,
    },
    detailTotal: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#222',
    },
    itemCard: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        padding: 12,
        marginHorizontal: 12,
        marginBottom: 8,
        borderRadius: 12,
        elevation: 1,
    },
    image: {
        width: 70,
        height: 70,
        borderRadius: 10,
        marginRight: 12,
    },
    itemName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#222',
    },
    itemQty: {
        fontSize: 13,
        color: '#555',
        marginTop: 4,
    },
    itemPrice: {
        fontSize: 14,
        color: '#e8612c',
        fontWeight: 'bold',
        marginTop: 4,
    },
    detailButtons: {
        flexDirection: 'row',
        marginHorizontal: 12,
        marginBottom: 12,
        gap: 10,
    },
    backBtn: {
        flex: 1,
        backgroundColor: '#888',
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    backBtnText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    deleteBtn: {
        flex: 1,
        backgroundColor: '#e74c3c',
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    deleteBtnText: {
        color: '#fff',
        fontWeight: 'bold',
    },
});
