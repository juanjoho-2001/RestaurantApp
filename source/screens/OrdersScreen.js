import React, { useState, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, SafeAreaView, TouchableOpacity, Image, Alert, Modal, ScrollView,} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";

const STATUS_OPTIONS = [
    "Preparing  🍳",
    "On the way 🚗",
    "Delivered ✅",
    "Cancelled ❌",
];

export default function OrdersScreen() {

    const [orders, setOrders]                 = useState([]);
    const [selectedOrder, setSelectedOrder]   = useState(null);
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [editingOrder, setEditingOrder]     = useState(null);

    useFocusEffect(
        useCallback(() => {
            loadOrders();
        }, [])
    );

    const getOrderKey = async () => {
        const activeUserData = await AsyncStorage.getItem('ActiveUser');
        const activeUser     = activeUserData ? JSON.parse(activeUserData) : null;
        return activeUser ? `orders_${activeUser.email}` : 'orders';
    };

    const loadOrders = async () => {
        try {
            const orderKey = await getOrderKey();
            const data     = await AsyncStorage.getItem(orderKey);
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
            "Delete order",
            "Are you sure you want to delete this order?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete", style: "destructive",
                    onPress: async () => {
                        try {
                            const orderKey = await getOrderKey();
                            const data     = await AsyncStorage.getItem(orderKey);
                            const parsed   = data ? JSON.parse(data) : [];
                            const updated  = parsed.filter(o => o.id !== orderId);
                            await AsyncStorage.setItem(orderKey, JSON.stringify(updated));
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

    const openEditModal = (order) => {
        setEditingOrder({ ...order });
        setEditModalVisible(true);
    };

    const saveEdit = async (newStatus) => {
        try {
            const orderKey = await getOrderKey();
            const data     = await AsyncStorage.getItem(orderKey);
            const parsed   = data ? JSON.parse(data) : [];
            const updated  = parsed.map(o =>
                o.id === editingOrder.id ? { ...o, status: newStatus } : o
            );
            await AsyncStorage.setItem(orderKey, JSON.stringify(updated));
            setOrders([...updated].reverse());

            if (selectedOrder?.id === editingOrder.id) {
                setSelectedOrder({ ...selectedOrder, status: newStatus });
            }

            setEditModalVisible(false);
            Alert.alert("✅ Updated", "The order status has been updated.");
        } catch (error) {
            console.log("Error updating order", error);
        }
    };

    const EditModal = () => (
        <Modal
            visible={editModalVisible}
            transparent
            animationType="slide"
            onRequestClose={() => setEditModalVisible(false)}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalCard}>
                    <Text style={styles.modalTitle}>Change Order Status</Text>
                    <Text style={styles.modalSub}>Select the new status:</Text>

                    {STATUS_OPTIONS.map((status) => (
                        <TouchableOpacity
                            key={status}
                            style={[
                                styles.statusOption,
                                editingOrder?.status === status && styles.statusOptionActive
                            ]}
                            onPress={() => saveEdit(status)}
                        >
                            <Text style={[
                                styles.statusOptionText,
                                editingOrder?.status === status && styles.statusOptionTextActive
                            ]}>
                                {status}
                            </Text>
                        </TouchableOpacity>
                    ))}

                    <TouchableOpacity
                        style={styles.cancelModalBtn}
                        onPress={() => setEditModalVisible(false)}
                    >
                        <Text style={styles.cancelModalText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );

    // Vista de detalle
    if (selectedOrder) {
        return (
            <SafeAreaView style={styles.container}>
                <EditModal />

                <View style={styles.headerBar}>
                    <Text style={styles.headerTitle}>Order Details</Text>
                </View>

                <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
                    <View style={styles.detailCard}>
                        <Text style={styles.detailDate}>{selectedOrder.date}</Text>
                        <Text style={styles.detailStatus}>{selectedOrder.status}</Text>
                        <Text style={styles.detailTotal}>
                            Total: $ {Number(selectedOrder.total).toFixed(2)} MXN
                        </Text>
                    </View>

                    <FlatList
                        data={selectedOrder.items || []}
                        keyExtractor={(item) => item.idMeal.toString()}
                        scrollEnabled={false}
                        renderItem={({ item }) => (
                            <View style={styles.itemCard}>
                                <Image source={{ uri: item.strMealThumb }} style={styles.image} />
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.itemName} numberOfLines={2}>{item.strMeal}</Text>
                                    <Text style={styles.itemQty}>Amount: {item.qty}</Text>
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
                            <Text style={styles.backBtnText}>← Back</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.editBtn}
                            onPress={() => openEditModal(selectedOrder)}
                        >
                            <Text style={styles.editBtnText}>✏️ Edit</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.deleteBtn}
                            onPress={() => deleteOrder(selectedOrder.id)}
                        >
                            <Text style={styles.deleteBtnText}>🗑 Delete</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </SafeAreaView>
        );
    }

    // Vista principal
    return (
        <SafeAreaView style={styles.container}>
            <EditModal />

            <View style={styles.headerBar}>
                <Text style={styles.headerTitle}>🧾 My Orders</Text>
            </View>

            {orders.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyIcon}>🍜</Text>
                    <Text style={styles.emptyText}>No orders yet</Text>
                    <Text style={styles.emptySubText}>Place your first order from the menu</Text>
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
                                    {item.totalItems} saucer{item.totalItems !== 1 ? 's' : ''}
                                </Text>
                            </View>

                            <View style={styles.cardFooter}>
                                <Text style={styles.seeDetail}>View details →</Text>
                                <TouchableOpacity onPress={() => openEditModal(item)}>
                                    <Text style={styles.editInline}>✏️ Edit status</Text>
                                </TouchableOpacity>
                            </View>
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

    // Header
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

    // Estado vacío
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

    // Card de pedido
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
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
    },
    seeDetail: {
        color: '#e8612c',
        fontSize: 13,
        fontWeight: '600',
    },
    editInline: {
        color: '#e8612c',
        fontSize: 13,
        fontWeight: '600',
    },

    // Detalle del pedido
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

    // Items del detalle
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

    // Botones del detalle
    detailButtons: {
        flexDirection: 'row',
        marginHorizontal: 12,
        marginTop: 10,
        marginBottom: 12,
        gap: 8,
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
    editBtn: {
        flex: 1,
        backgroundColor: '#e8612c',
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    editBtnText: {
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

    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalCard: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 24,
        paddingBottom: 40,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#222',
        marginBottom: 4,
    },
    modalSub: {
        fontSize: 14,
        color: '#888',
        marginBottom: 16,
    },
    statusOption: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 10,
        padding: 14,
        marginBottom: 8,
        alignItems: 'center',
    },
    statusOptionActive: {
        borderColor: '#e8612c',
        backgroundColor: '#fff3ec',
    },
    statusOptionText: {
        fontSize: 15,
        color: '#333',
    },
    statusOptionTextActive: {
        color: '#e8612c',
        fontWeight: 'bold',
    },
    cancelModalBtn: {
        marginTop: 8,
        padding: 14,
        borderRadius: 12,
        backgroundColor: '#f0f0f0',
        alignItems: 'center',
    },
    cancelModalText: {
        color: '#888',
        fontWeight: 'bold',
        fontSize: 15,
    },
});