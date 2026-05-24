import React, { useState } from "react";
import {ActivityIndicator, FlatList, View, SafeAreaView, Text, TouchableOpacity, Image, StyleSheet, ScrollView} from "react-native";

const localDishes = [
    {
        idMeal: "123456",
        strMeal: "Tacos de Birria",
        strCategory: "Beef",
        strArea: "México",
        strMealThumb: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=500&q=80",
        price: 85,
        description: "Beef birria tacos served with consommé, onion, cilantro and lime.",
        isLocal: true,
    },
    {
        idMeal: "123457",
        strMeal: "Pizza Margherita",
        strCategory: "Pizzas",
        strArea: "Italia",
        strMealThumb: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&q=80",
        price: 120,
        description: "Classic pizza with tomato sauce, fresh mozzarella and basil.",
        isLocal: true,
    },
    {
        idMeal: "123458",
        strMeal: "Enchiladas Verdes",
        strCategory: "Chicken",
        strArea: "México",
        strMealThumb: "https://images.unsplash.com/photo-1534352956036-cd81e27dd615?w=500&q=80",
        price: 75,
        description: "Enchiladas smothered in green salsa with chicken, sour cream and cheese.",
        isLocal: true,
    },
    {
        idMeal: "123459",
        strMeal: "Hamburguesa Clásica",
        strCategory: "Beef",
        strArea: "USA",
        strMealThumb: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80",
        price: 95,
        description: "Beef burger with lettuce, tomato, cheddar cheese and special house sauce.",
        isLocal: true,
    },
    {
        idMeal: "123460",
        strMeal: "Sushi Roll Mixto",
        strCategory: "Seafood",
        strArea: "Japón",
        strMealThumb: "https://images.unsplash.com/photo-1553621042-f6e147245754?w=500&q=80",
        price: 150,
        description: "Mixed roll with salmon, tuna and shrimp, topped with avocado and soy sauce.",
        isLocal: true,
    },
    {
        idMeal: "123461",
        strMeal: "Pasta Alfredo",
        strCategory: "Pasta",
        strArea: "Italia",
        strMealThumb: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=500&q=80",
        price: 110,
        description: "Fettuccine in creamy Alfredo sauce with grilled chicken and parmesan.",
        isLocal: true,
    },
    {
        idMeal: "123462",
        strMeal: "Espagueti Boloñesa",
        strCategory: "Pasta",
        strArea: "Italia",
        strMealThumb: "https://images.unsplash.com/photo-1622973536968-3ead9e780960?w=500&q=80",
        price: 105,
        description: "Spaghetti with ground beef Bolognese sauce, tomato and Italian herbs.",
        isLocal: true,
    },
    {
        idMeal: "123463",
        strMeal: "Alitas BBQ",
        strCategory: "Chicken",
        strArea: "USA",
        strMealThumb: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=500&q=80",
        price: 90,
        description: "Chicken wings tossed in smoky BBQ sauce, served with fries.",
        isLocal: true,
    },
    {
        idMeal: "123464",
        strMeal: "Ensalada César",
        strCategory: "Vegetarian",
        strArea: "México",
        strMealThumb: "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=500&q=80",
        price: 70,
        description: "Romaine lettuce with Caesar dressing, croutons, parmesan and grilled chicken.",
        isLocal: true,
    },
    {
        idMeal: "123465",
        strMeal: "Brownie con Helado",
        strCategory: "Dessert",
        strArea: "USA",
        strMealThumb: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&q=80",
        price: 65,
        description: "Warm chocolate brownie topped with a scoop of vanilla ice cream and caramel.",
        isLocal: true,
    },
];

const CATEGORIES = ["All", "Beef", "Chicken", "Seafood", "Vegetarian", "Dessert", "Pasta", "Pizzas"];

export default function HomeScreen({ navigation }) {
    const [dishes, setDishes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState("All");

    React.useEffect(() => {
        getDishes();
    }, []);

    const getDishes = () => {
        const URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

        fetch(URL)
            .then((res) => {
                if (!res.ok) throw new Error("Error connecting to the server");
                return res.json();
            })
            .then((data) => {
                const apiDishes = (data.meals || []).map((item) => ({
                    ...item,
                    price: Math.floor(Math.random() * 80) + 60,
                    isLocal: false,
                }));
                setDishes([...localDishes, ...apiDishes]);
                setIsLoading(false);
            })
            .catch((err) => {
                setError(err.message);
                setIsLoading(false);
            });
    };

    const filteredDishes =
        selectedCategory === "All"
            ? dishes
            : dishes.filter((d) => d.strCategory === selectedCategory);

    return (
        <SafeAreaView style={styles.container}>

            {/* Header con categorías adentro */}
            <View style={styles.headerBar}>
                <Text style={styles.headerTitle}>🍽️ RestaurantApp</Text>
                <Text style={styles.headerSub}>¿What would you like to eat today?</Text>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoryContent}
                    style={styles.categoryScroll}
                >
                    {CATEGORIES.map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={[
                                styles.categoryBtn,
                                selectedCategory === cat && styles.categoryBtnActive
                            ]}
                            onPress={() => setSelectedCategory(cat)}
                        >
                            <Text style={[
                                styles.categoryText,
                                selectedCategory === cat && styles.categoryTextActive
                            ]}>
                                {cat}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Lista de platillos */}
            {isLoading ? (
                <ActivityIndicator color='#e8612c' size='large' style={{ marginTop: 40 }} />
            ) : error ? (
                <Text style={styles.errorText}>{error}</Text>
            ) : (
                <FlatList
                    showsVerticalScrollIndicator={false}
                    data={filteredDishes}
                    keyExtractor={(item) => item.idMeal.toString()}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.card}
                            onPress={() => navigation.navigate('DishDetails', { dish: item })}
                        >
                            <Image
                                source={{ uri: item.strMealThumb }}
                                style={styles.image}
                            />
                            <View style={styles.cardInfo}>
                                <Text style={styles.dishName} numberOfLines={2}>
                                    {item.strMeal}
                                </Text>
                                <Text style={styles.dishCategory}>
                                    {item.strCategory} • {item.strArea}
                                </Text>
                                <Text style={styles.dishPrice}>
                                    $ {item.price} MXN
                                </Text>
                                {item.isLocal && (
                                    <Text style={styles.localBadge}>🏠 House Special</Text>
                                )}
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
    headerBar: {
        backgroundColor: '#e8612c',
        paddingTop: 45,
        paddingHorizontal: 20,
        paddingBottom: 14,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    headerSub: {
        fontSize: 13,
        color: '#ffd5c2',
        marginTop: 2,
        marginBottom: 4,
    },
    categoryScroll: {
        marginTop: 10,
    },
    categoryContent: {
        alignItems: 'center',
        gap: 8,
        paddingBottom: 4,
    },
    categoryBtn: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.25)',
        marginRight: 4,
    },
    categoryBtnActive: {
        backgroundColor: '#fff',
    },
    categoryText: {
        fontSize: 13,
        color: '#fff',
        fontWeight: '500',
    },
    categoryTextActive: {
        color: '#e8612c',
        fontWeight: 'bold',
    },
    card: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 14,
        marginHorizontal: 12,
        marginTop: 12,
        padding: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
    },
    image: {
        width: 100,
        height: 100,
        borderRadius: 10,
        marginRight: 12,
    },
    cardInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    dishName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#222',
        marginBottom: 4,
    },
    dishCategory: {
        fontSize: 12,
        color: '#888',
        marginBottom: 6,
    },
    dishPrice: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#e8612c',
    },
    localBadge: {
        fontSize: 11,
        color: '#e8612c',
        fontWeight: 'bold',
        marginTop: 4,
    },
    errorText: {
        color: 'red',
        textAlign: 'center',
        marginTop: 30,
        fontSize: 16,
    },
});
