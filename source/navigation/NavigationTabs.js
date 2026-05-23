import React from "react";
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import HomeScreen from "../screens/HomeScreen";
import CartScreen from "../screens/CartScreen";
import OrdersScreen from "../screens/OrdersScreen";

const Tabs = createBottomTabNavigator();

export default function NavigationTabs() {
    return (
        <Tabs.Navigator
            screenOptions={{
                tabBarActiveTintColor: '#e8612c',
                tabBarInactiveTintColor: 'gray',
            }}>
            <Tabs.Screen
                name="Menú"
                component={HomeScreen}
                options={{
                    headerShown: false,
                    tabBarIcon: ({ color, size }) => (
                        <AntDesign name="home" size={size} color={color} />
                    )
                }}
            />
            <Tabs.Screen
                name="Orden"
                component={CartScreen}
                options={{
                    headerShown: false,
                    tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="silverware-fork-knife" size={size} color={color} />
                    )
                }}
            />
            <Tabs.Screen
                name="Pedidos"
                component={OrdersScreen}
                options={{
                    headerShown: false,
                    tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="clipboard-list" size={size} color={color} />
                    )
                }}
            />
        </Tabs.Navigator>
    );
}