import React from "react";
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AntDesign from '@expo/vector-icons/AntDesign';
import HomeScreen from "../screens/HomeScreen";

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
        </Tabs.Navigator>
    );
}