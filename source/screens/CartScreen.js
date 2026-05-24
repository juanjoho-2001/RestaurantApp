import React, { useState, useCallback } from "react";
import {View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, Image, Alert,} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useNavigation } from '@react-navigation/native';

export default function CartScreen() {

    const [cart, setCart] = useState([]);
    const navigation      = useNavigation();

    useFocusEffect(
        useCallback(() => {
            loadCart();
        }, [])
    );

    const getCartKey = async () => {
        const activeUserData = await AsyncStorage.getItem('ActiveUser');
        const activeUser     = activeUserData ? JSON.parse(activeUserData) : null;
        return activeUser ? `cart_${activeUser.email}` : 'cart';
    };

    const loadCart = async () => {
        try {
            const cartKey = await getCartKey();
            const data    = await AsyncStorage.getItem(cartKey);
            if (data) {
                setCart(JSON.parse(data));
            } else {
                setCart([]);
            }
        } catch (error) {
            console.log("Error loading cart", error);
        }
    };

    const saveCart = async (updatedCart) => {
        const cartKey = await getCartKey();
        setCart(updatedCart);
        await AsyncStorage.setItem(cartKey, JSON.stringify(updatedCart));
    };

    const increaseQty = (idMeal) => {
        const updated = cart.map(item =>
            item.idMeal === idMeal ? { ...item, qty: item.qty + 1 } : item
        );
        saveCart(updated);
    };

    const decreaseQty = (idMeal) => {
        const updated = cart
            .map(item =>
                item.idMeal === idMeal ? { ...item, qty: item.qty - 1 } : item
            )
            .filter(item => item.qty > 0);
        saveCart(updated);
    };

    const removeItem = (idMeal) => {
        const updated = cart.filter(item => item.idMeal !== idMeal);
        saveCart(updated);
    };

    const getTotal = () => {
        return cart.reduce((sum, item) => sum + item.price * item.qty, 0).toFixed(2);
    };

    const handleOrder = async () => {
        if (cart.length === 0) return;

        try {
            const activeUserData = await AsyncStorage.getItem('ActiveUser');
            const activeUser     = activeUserData ? JSON.parse(activeUserData) : null;
            const orderKey       = activeUser ? `orders_${activeUser.email}` : 'orders';
            const cartKey        = await getCartKey();

            const newOrder = {
                id: Date.now(),
                items: cart,
                total: getTotal(),
                totalItems: cart.reduce((sum, item) => sum + item.qty, 0),
                date: new Date().toLocaleString(),
                status: "En preparación 🍳",
            };

            const existingOrders = await AsyncStorage.getItem(orderKey);
            const orders         = existingOrders ? JSON.parse(existingOrders) : [];
            orders.push(newOrder);

            await AsyncStorage.setItem(orderKey, JSON.stringify(orders));
            await AsyncStorage.removeItem(cartKey);
            setCart([]);

            Alert.alert(
                "✅ Order confirmed",
                "Your order is being prepared. Enjoy your meal!",
                [{
                    text: "View my orders",
                    onPress: () => navigation.navigate('HomeScreen', { screen: 'Pedidos' })
                }]
            );

        } catch (error) {
            console.log("Error saving order", error);
        }
    };

    return (
        <SafeAreaView style={styles.container}>

            <View style={styles.headerBar}>
                <Text style={styles.headerTitle}>🍽️ My Order</Text>
            </View>

            {cart.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyIcon}>🍽️</Text>
                    <Text style={styles.emptyText}>Your order is empty</Text>
                    <Text style={styles.emptySubText}>Explore the menu and add something delicious</Text>
                </View>
            ) : (
                <>
                    <FlatList
                        data={cart}
                        keyExtractor={(item) => item.idMeal.toString()}
                        contentContainerStyle={{ paddingBottom: 10 }}
                        renderItem={({ item }) => (
                            <View style={styles.card}>
                                <Image
                                    source={{ uri: item.strMealThumb }}
                                    style={styles.image}
                                />
                                <View style={styles.info}>
                                    <Text style={styles.name} numberOfLines={2}>
                                        {item.strMeal}
                                    </Text>

                                    <Text style={styles.price}>
                                        $ {item.price} MXN
                                    </Text>

                                    <View style={styles.qtyRow}>
                                        <TouchableOpacity
                                            style={styles.qtyButton}
                                            onPress={() => decreaseQty(item.idMeal)}
                                        >
                                            <Text style={styles.qtyBtnText}>−</Text>
                                        </TouchableOpacity>

                                        <Text style={styles.qtyText}>{item.qty}</Text>

                                        <TouchableOpacity
                                            style={styles.qtyButton}
                                            onPress={() => increaseQty(item.idMeal)}
                                        >
                                            <Text style={styles.qtyBtnText}>+</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity onPress={() => removeItem(item.idMeal)}>
                                            <Text style={styles.delete}>Eliminar</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        )}
                    />

                    <View style={styles.footer}>
                        <Text style={styles.total}>
                            Total: $ {getTotal()} MXN
                        </Text>

                        <TouchableOpacity
                            style={styles.orderButton}
                            onPress={handleOrder}
                        >
                            <Text style={styles.orderButtonText}>
                                Confirm Order
                            </Text>
                        </TouchableOpacity>
                    </View>
                </>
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

    // Card de platillo
    card: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        padding: 12,
        marginHorizontal: 12,
        marginTop: 10,
        borderRadius: 14,
        elevation: 2,
    },
    image: {
        width: 90,
        height: 90,
        borderRadius: 10,
        marginRight: 12,
    },
    info: {
        flex: 1,
        justifyContent: 'space-between',
    },
    name: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#222',
    },
    price: {
        fontSize: 16,
        color: '#e8612c',
        fontWeight: 'bold',
    },

    // Cantidad
    qtyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
        gap: 8,
    },
    qtyButton: {
        backgroundColor: '#f0e6dc',
        width: 30,
        height: 30,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
    },
    qtyBtnText: {
        fontSize: 18,
        color: '#e8612c',
        fontWeight: 'bold',
    },
    qtyText: {
        fontSize: 16,
        fontWeight: 'bold',
        minWidth: 20,
        textAlign: 'center',
    },
    delete: {
        color: 'red',
        fontSize: 13,
        marginLeft: 6,
    },

    // Footer
    footer: {
        backgroundColor: '#fff',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#f0e6dc',
    },
    total: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#222',
        marginBottom: 12,
    },
    orderButton: {
        backgroundColor: '#e8612c',
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
    },
    orderButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
});