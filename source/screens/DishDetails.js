import React, { useState } from "react";
import { SafeAreaView, View, Text, Image, TouchableOpacity, StyleSheet, ScrollView, Alert} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DishDetails({ route, navigation }) {
    const { dish } = route.params;

    const addToCart = async () => {
        try {
            const activeUserData = await AsyncStorage.getItem('ActiveUser');
            const activeUser     = activeUserData ? JSON.parse(activeUserData) : null;
            const cartKey        = activeUser ? `cart_${activeUser.email}` : 'cart';
            const data           = await AsyncStorage.getItem(cartKey);
            let cart = data ? JSON.parse(data) : [];

            const exist = cart.find(item => item.idMeal === dish.idMeal);

            if (exist) {
                cart = cart.map(item =>
                    item.idMeal === dish.idMeal
                        ? { ...item, qty: item.qty + 1 }
                        : item
                );
            } else {
                cart.push({ ...dish, qty: 1 });
            }

            await AsyncStorage.setItem(cartKey, JSON.stringify(cart));
            Alert.alert("✅ Added", `${dish.strMeal} was added to your order`);

        } catch (error) {
            console.log("Error", error);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* Imagen del platillo */}
                <Image source={{ uri: dish.strMealThumb }} style={styles.image} />

                {/* Badge local */}
                {dish.isLocal && (
                    <View style={styles.localBadgeContainer}>
                        <Text style={styles.localBadge}>🏠 House Special</Text>
                    </View>
                )}

                {/* Información */}
                <View style={styles.infoContainer}>
                    <Text style={styles.title}>{dish.strMeal}</Text>

                    <View style={styles.row}>
                        <Text style={styles.label}>Category:</Text>
                        <Text style={styles.value}>{dish.strCategory}</Text>
                    </View>

                    <View style={styles.row}>
                        <Text style={styles.label}>Origin  :</Text>
                        <Text style={styles.value}>{dish.strArea}</Text>
                    </View>

                    <Text style={styles.price}>$ {dish.price} MXN</Text>

                    {dish.description ? (
                        <>
                            <Text style={styles.sectionTitle}>Preparation</Text>
                            <Text style={styles.description}>{dish.description}</Text>
                        </>
                    ) : dish.strInstructions ? (
                        <>
                            <Text style={styles.sectionTitle}>Preparation</Text>
                            <Text style={styles.description}>
                                {dish.strInstructions}
                            </Text>
                        </>
                    ) : null}
                </View>

                {/* Botones */}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <Text style={styles.buttonText}>← Go Back  </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.addButton} onPress={addToCart}>
                        <Text style={styles.buttonText}>🍽️ Order Now</Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f1ec',
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 30,
    },
    image: {
        width: '100%',
        height: 280,
        resizeMode: 'cover',
    },
    localBadgeContainer: {
        backgroundColor: '#fff3ec',
        padding: 8,
        alignItems: 'center',
    },
    localBadge: {
        color: '#e8612c',
        fontWeight: 'bold',
        fontSize: 13,
    },
    infoContainer: {
        backgroundColor: '#fff',
        margin: 12,
        borderRadius: 16,
        padding: 16,
        elevation: 2,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#222',
        marginBottom: 12,
    },
    row: {
        flexDirection: 'row',
        marginBottom: 6,
    },
    label: {
        fontWeight: 'bold',
        color: '#555',
        fontSize: 14,
        marginRight: 6,
    },
    value: {
        color: '#333',
        fontSize: 14,
    },
    price: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#e8612c',
        marginTop: 10,
        marginBottom: 10,
    },
    sectionTitle: {
        fontWeight: 'bold',
        fontSize: 16,
        color: '#333',
        marginTop: 10,
        marginBottom: 6,
    },
    description: {
        fontSize: 14,
        color: '#555',
        lineHeight: 20,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginHorizontal: 12,
        marginTop: 10,
        marginBottom: 30,
    },
    backButton: {
        backgroundColor: '#888',
        padding: 14,
        borderRadius: 12,
        flex: 1,
        marginRight: 8,
        alignItems: 'center',
    },
    addButton: {
        backgroundColor: '#e8612c',
        padding: 14,
        borderRadius: 12,
        flex: 1,
        marginLeft: 8,
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 15,
    },
});
