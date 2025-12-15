import { Layout } from "../../ui/layout/layout";
import { Text } from "../../ui/text/text";
import { useState, useEffect } from 'react';

import { registerAPI } from "../../../api/auth";
import {encryptWithPassword, hashPassword, generateAccountKey} from "../../../api/utils/crypto.jsx"

const maskEmail = (email) => {
	if (!email || !email.includes("@")) return email;
	
	const [local, domain] = email.split("@");
	if (local.length <= 2)
		return local[0] + "∙" + "@" + domain;
	
	const first = local[0];
	const last = local[local.length - 1];
	const masked = first + "∙".repeat(local.length - 2) + last;
	
	return masked + "@" + domain;
};

const RegisterCheckEmail = ({ email, password }) => {
    const [status, setStatus] = useState('loading');
    const masked = maskEmail(email);

    useEffect(() => {
        const register = async () => {
            try {

                const result = await registerAPI(
                    email,                            // string
                    password,                         // string
                );

                
                if (result.success) {
                    setStatus('success');
                    console.log('✅ Регистрация успешна');
                } else {
                    setStatus('error');
                    console.error('❌ Ошибка сервера:', result.message);
                }
                
            } catch (error) {
                console.error('💥 Ошибка регистрации:', error);
                setStatus('error');
            }
        };

        register();
    }, [email, password]);

    return (
        <Layout orientation="vertical" gap="15px">
            <Text variant="display">
                Проверьте почту <br/> {masked}
            </Text>
            
            {status === 'loading' && (
                <Text variant="title" color="var(--color-gray)">
                    Регистрация...
                </Text>
            )}
            
            {status === 'success' && (
                <>
                    <Text variant="title" color="var(--color-gray)">
                        Мы отправили ссылку для подтверждения регистрации
                    </Text>
                    <Text variant="title">
                        Может быть в папке Спам
                    </Text>
                </>
            )}
            
            {status === 'error' && (
                <Text variant="title" color="var(--color-red)">
                    Ошибка регистрации. Попробуйте позже.
                </Text>
            )}
        </Layout>
    );
};

export default RegisterCheckEmail;
