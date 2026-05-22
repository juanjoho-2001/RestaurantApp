import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, SafeAreaView, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";

export default function SignInScreen({ route }) {
    const [user, setUser]         = useState('');
    const [email, setEmail]       = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const navigation = useNavigation();
    const { userList } = route.params;

    const [newUserList, setNewUserList] = useState([]);

    React.useEffect(() => {
        if (route.params?.userList) {
            setNewUserList(route.params.userList);
        }
    }, [route.params?.userList]);

    const createUser = async () => {
        setErrorMsg('');

        if (!user.trim() || !email.trim() || !password.trim()) {
            setErrorMsg('Todos los campos son obligatorios.');
            return;
        }

        const exists = userList.find(
            (u) => u.email.trim().toLowerCase() === email.trim().toLowerCase()
        );

        if (exists) {
            setErrorMsg('Ya existe una cuenta con ese correo.');
            return;
        }

        const newUser = { user, email, password };
        const users = [...userList, newUser];

        try {
            await AsyncStorage.setItem('userList', JSON.stringify(users));
            navigation.replace('Login', { userList: users });
        } catch (error) {
            console.error('Error, no se pudo crear la cuenta', error);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.logo}>🍽️</Text>
                <Text style={styles.appName}>RestaurantApp</Text>
                <Text style={styles.subtitle}>Crea tu cuenta</Text>
            </View>

            <View style={styles.form}>
                <Text style={styles.label}>Nombre completo</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="Tu nombre"
                    onChangeText={(v) => { setUser(v); setErrorMsg(''); }}
                />

                <Text style={styles.label}>Correo electrónico</Text>
                <TextInput
                    style={styles.textInput}
                    keyboardType='email-address'
                    placeholder="tucorreo@ejemplo.com"
                    autoCapitalize="none"
                    onChangeText={(v) => { setEmail(v); setErrorMsg(''); }}
                />

                <Text style={styles.label}>Contraseña</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="Mínimo 6 caracteres"
                    secureTextEntry={true}
                    onChangeText={(v) => { setPassword(v); setErrorMsg(''); }}
                />

                {errorMsg !== '' && (
                    <Text style={styles.errorText}>{errorMsg}</Text>
                )}

                <TouchableOpacity style={styles.button} onPress={createUser}>
                    <Text style={styles.buttonText}>Crear cuenta</Text>
                </TouchableOpacity>

                <View style={styles.divider} />

                <TouchableOpacity onPress={() => navigation.replace('Login', { userList })}>
                    <Text style={styles.backText}>¿Ya tienes cuenta? Inicia sesión</Text>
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
    header: {
        backgroundColor: '#e8612c',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    logo: {
        fontSize: 50,
        marginBottom: 8,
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
    button: {
        backgroundColor: '#e8612c',
        padding: 15,
        borderRadius: 12,
        marginTop: 5,
        width: '100%',
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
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
    backText: {
        color: '#e8612c',
        fontSize: 15,
        fontWeight: '600',
    },
});