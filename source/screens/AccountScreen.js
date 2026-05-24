import React, { useState, useEffect } from "react";
import {View, Text, SafeAreaView, TouchableOpacity, TextInput, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView, } from "react-native";
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AccountScreen() {
    const [activeUser, setActiveUser]         = useState(null);
    const [editMode, setEditMode]             = useState(false);
    const [userName, setUserName]             = useState('');
    const [userEmail, setUserEmail]           = useState('');
    const [userPassword, setUserPassword]     = useState('');

    const navigation = useNavigation();

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const saved = await AsyncStorage.getItem('ActiveUser');
            if (saved) {
                const parsed = JSON.parse(saved);
                setActiveUser(parsed);
                setUserName(parsed.user);
                setUserEmail(parsed.email);
                setUserPassword(parsed.password);
            }
        } catch (error) {
            console.log('Error loading user', error);
        }
    };

    const saveChanges = async () => {
        if (!userName.trim() || !userEmail.trim() || !userPassword.trim()) {
            Alert.alert("Error", "All fields are required.");
            return;
        }
        try {
            const updatedUser = { ...activeUser, user: userName, email: userEmail, password: userPassword };
            await AsyncStorage.setItem('ActiveUser', JSON.stringify(updatedUser));
            const raw = await AsyncStorage.getItem('userList');
            if (raw) {
                const list = JSON.parse(raw);
                const updatedList = list.map((u) => u.email === activeUser.email ? updatedUser : u);
                await AsyncStorage.setItem('userList', JSON.stringify(updatedList));
            }
            setActiveUser(updatedUser);
            setEditMode(false);
            Alert.alert("✅ Success", "Profile updated successfully.");
        } catch (error) {
            console.log('Error updating user', error);
        }
    };

    const deleteAccount = () => {
        Alert.alert("Delete Account", "Are you sure? This action cannot be undone.", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete", style: "destructive",
                onPress: async () => {
                    try {
                        const raw = await AsyncStorage.getItem('userList');
                        if (raw) {
                            const list = JSON.parse(raw);
                            const filtered = list.filter((u) => u.email !== activeUser.email);
                            await AsyncStorage.setItem('userList', JSON.stringify(filtered));
                        }
                        await AsyncStorage.removeItem('ActiveUser');
                        navigation.replace('Login');
                    } catch (error) {
                        console.log('Error deleting account', error);
                    }
                }
            }
        ]);
    };

    const logout = async () => {
        await AsyncStorage.removeItem('ActiveUser');
        navigation.replace('Login');
    };

    // Vista de edición
    if (editMode) {
        return (
            <SafeAreaView style={styles.container}>

                <View style={styles.header}>
                    <Text style={styles.logo}>👤</Text>
                    <Text style={styles.appName}>Edit Profile</Text>
                    <Text style={styles.subtitle}>Update your information</Text>
                </View>

                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                >
                    <ScrollView
                        contentContainerStyle={{ flexGrow: 1 }}
                        keyboardShouldPersistTaps="handled"
                    >
                        <View style={styles.form}>

                            <Text style={styles.label}>Name</Text>
                            <TextInput
                                style={styles.textInput}
                                value={userName}
                                onChangeText={setUserName}
                                placeholder="Your name"
                            />

                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                style={styles.textInput}
                                value={userEmail}
                                onChangeText={setUserEmail}
                                placeholder="Your email"
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />

                            <Text style={styles.label}>Password</Text>
                            <TextInput
                                style={styles.textInput}
                                value={userPassword}
                                onChangeText={setUserPassword}
                                placeholder="Your password"
                                secureTextEntry
                            />

                            <TouchableOpacity style={styles.button} onPress={saveChanges}>
                                <Text style={styles.buttonText}>Save Changes</Text>
                            </TouchableOpacity>

                            <View style={styles.divider} />

                            <TouchableOpacity
                                style={styles.secondaryButton}
                                onPress={() => setEditMode(false)}
                            >
                                <Text style={styles.secondaryButtonText}>Cancel</Text>
                            </TouchableOpacity>

                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>

            </SafeAreaView>
        );
    }

    // Vista principal
    return (
        <SafeAreaView style={styles.container}>

            <View style={styles.header}>
                <Text style={styles.logo}>👤</Text>
                <Text style={styles.appName}>{activeUser?.user}</Text>
                <Text style={styles.subtitle}>{activeUser?.email}</Text>
            </View>

            <View style={styles.form}>

                <Text style={styles.sectionTitle}>My Account</Text>

                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Name</Text>
                    <Text style={styles.infoValue}>{activeUser?.user}</Text>
                </View>

                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Email</Text>
                    <Text style={styles.infoValue}>{activeUser?.email}</Text>
                </View>

                <TouchableOpacity style={styles.button} onPress={() => setEditMode(true)}>
                    <Text style={styles.buttonText}>✏️ Edit Profile</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.button, styles.deleteBtn]} onPress={deleteAccount}>
                    <Text style={styles.buttonText}>🗑 Delete Account</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.button, styles.logoutBtn]} onPress={logout}>
                    <Text style={styles.buttonText}>👤 Logout</Text>
                </TouchableOpacity>

            </View>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },

    // Header
    header: {
        backgroundColor: '#e8612c',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 50,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    logo: {
        fontSize: 60,
        marginBottom: 10,
    },
    appName: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    subtitle: {
        fontSize: 14,
        color: '#ffd5c2',
        marginTop: 4,
    },

    // Formulario / contenido
    form: {
        flex: 1,
        paddingHorizontal: 30,
        paddingVertical: 30,
    },
    label: {
        alignSelf: 'flex-start',
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 6,
    },
    textInput: {
        width: '100%',
        backgroundColor: '#f7f7f7',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
        fontSize: 15,
        color: '#000',
    },

    // Título de sección
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
        marginTop: 10,
    },

    // Filas de info
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#f0e6dc',
        marginBottom: 20, 
    },
    infoLabel: {
        fontSize: 15,
        color: '#888',
    },
    infoValue: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333',
    },

    // Botones
    button: {
        backgroundColor: '#e8612c',
        padding: 15,
        borderRadius: 12,
        marginTop: 16,
        width: '100%',
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    secondaryButton: {
        borderWidth: 2,
        borderColor: '#e8612c',
        padding: 13,
        borderRadius: 12,
        width: '100%',
        alignItems: 'center',
    },
    secondaryButtonText: {
        color: '#e8612c',
        fontSize: 16,
        fontWeight: 'bold',
    },
    deleteBtn: {
        backgroundColor: '#e74c3c',
    },
    logoutBtn: {
        backgroundColor: '#aaa',
    },

    // Divisor
    divider: {
        borderBottomColor: "#eee",
        borderBottomWidth: 1,
        width: '100%',
        marginVertical: 10,
    },
});