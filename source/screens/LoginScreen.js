import React, { useState } from "react";
import { View, SafeAreaView, Text, TextInput, TouchableOpacity, StyleSheet, Image, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BackHandler } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";

export default function LoginScreen({ route }) {
    const [email, setEmail]       = useState('');
    const [password, setPassword] = useState('');
    const [userList, setUserList] = useState([]);
    const [errorMsg, setErrorMsg] = useState('');

    const navigation = useNavigation();

    React.useEffect(() => {
        const loadUserList = async () => {
            try {
                const savedUsers = await AsyncStorage.getItem('userList');
                if (savedUsers) setUserList(JSON.parse(savedUsers));
            } catch (error) {
                console.log('Error loading users', error);
            }
        };
        loadUserList();
    }, []);

    useFocusEffect(
        useCallback(() => {
            const subscription = BackHandler.addEventListener(
                "hardwareBackPress",
                () => {
                    BackHandler.exitApp();
                    return true;
                }
            );
            return () => subscription.remove();
        }, [])
    );

    const login = async () => {
        setErrorMsg('');

        if (!email.trim() || !password.trim()) {
            setErrorMsg('Please enter your email and password.');
            return;
        }

        if (userList.length === 0) {
            setErrorMsg('No users registered.');
            return;
        }

        const findUser = userList.find(
            (item) => item.email.trim().toLowerCase() === email.trim().toLowerCase()
                   && item.password === password
        );

        if (findUser) {
            try {
                await AsyncStorage.setItem('ActiveUser', JSON.stringify(findUser));
                navigation.navigate('HomeScreen', { userList });
            } catch (error) {
                console.log('Error saving session', error);
            }
        } else {
            setErrorMsg('Email or password incorrect. Please try again.');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.logo}>🍽️</Text>
                <Text style={styles.appName}>RestaurantApp</Text>
                <Text style={styles.subtitle}>Welcome</Text>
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
                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            style={styles.textInput}
                            placeholder="you@example.com"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            onChangeText={(v) => { setEmail(v); setErrorMsg(''); }}
                        />

                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.textInput}
                            placeholder="Your password"
                            secureTextEntry={true}
                            onChangeText={(v) => { setPassword(v); setErrorMsg(''); }}
                        />

                        {errorMsg !== '' && (
                            <Text style={styles.errorText}>{errorMsg}</Text>
                        )}

                        <TouchableOpacity style={styles.button} onPress={login}>
                            <Text style={styles.buttonText}>Sign In</Text>
                        </TouchableOpacity>

                        <View style={styles.divider} />

                        <Text style={styles.newUserText}>New user? Create your account</Text>
                        <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.replace('SignIn', { userList })}>
                            <Text style={styles.secondaryButtonText}>Sign Up</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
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
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
    },
    subtitle: {
        fontSize: 14,
        color: '#ffd5c2',
        marginTop: 4,
    },
    form: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 30,
    },
    label: {
        alignSelf: 'flex-start',
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 6,
    },
    button: {
        backgroundColor: '#e8612c',
        padding: 15,
        borderRadius: 12,
        marginTop: 10,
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
    textInput: {
        width: '100%',
        backgroundColor: '#f7f7f7',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
        fontSize: 15,
    },
    divider: {
        borderBottomColor: "#eee",
        borderBottomWidth: 1,
        width: '100%',
        marginVertical: 20,
    },
    errorText: {
        color: 'red',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 8,
        textAlign: 'center',
    },
    newUserText: {
        color: '#888',
        fontSize: 14,
        marginBottom: 12,
    },
});
