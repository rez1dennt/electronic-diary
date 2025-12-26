import React, { useEffect } from 'react';
import { useModalActions } from '../../../context/modalContext';
import { useModalData } from '../../../hook/useModalData';
import { InviteServiceInstance } from '../../../api/services/inviteService.jsx';
// import { hashString } from '../../../api/services/cryptoService.jsx';
import { Layout } from '../../ui/layout/layout.jsx';
import { Text } from '../../ui/text/text.jsx';
import { Button } from '../../ui/button/button.jsx';
import { Input } from '../../ui/Input/Input.jsx';
import { generateHash } from '../../../api/services/cryptoService.jsx';

const InviteProcess = ({ data, close, step, maxSteps }) => {
    const { nextStep, backStep } = useModalActions();
    const { getData, setData, getField, setField } = useModalData();
    

    useEffect(() => {
        console.log("inviteModal mounted");
        const currentData = getData() || {};
        if (!currentData.initialized) {
            setData({
                initialized: true,
                code: '',
                number: '',
            });
        }
    }, []);

    const handleConfirmNumber = async () => {
        // ✅ Исправлено: получаем значения
        const code = getField('code') || '';
        const number = parseInt(getField('number'));

        const url = window.location.href; 
        const urlObj = new URL(url);

        // Получаем path-параметр (id)
        const pathnameParts = urlObj.pathname.split('/'); 
        // '/invite/abc123' → ['', 'invite', 'abc123']
        const id = pathnameParts[2]; 

        // Получаем query-параметр (salt)
        const salt = urlObj.searchParams.get('salt');
        console.log(salt)

        if (code.length > 0 && number >= 1) {
            try {
                const codeHash = await generateHash(code, salt);
                const hash = await generateHash(code + (parseInt(number)), salt);

                const result = await InviteServiceInstance.checkInvite({
                    token: id,
                    join_hash: hash,
                    codeHash: codeHash
                });

                if (result.success) {
                    console.log("Success! Redirecting to /account");
                    window.location.href = "/account";
                } else {
                    console.error("Ошибка создания приглашения:", result.error);
                    // Можно показать ошибку пользователю
                }
            } catch (err) {
                console.error("❌ Ошибка создания приглашения:", err);
            }
        } else {
            console.log("Missing fields:", { code, number });
        }
    };

    // Рендер текущего шага
    const renderCurrentStep = () => {
        const code = getField('code') || '';
        const number = getField('number') || '';
        
        switch (step) {
            case 0: // код
                return (
                    <Layout orientation="vertical" gap="30px">
                        <Layout orientation="vertical" gap="10px">
                            <Input
                                variant="display"
                                placeholder="код старосты"
                                type="text"
                                value={code}
                                onChange={(e) => setField("code", e.target.value)}
                                autoFocus
                            />
                            <Text>
                                Введите код, который вам дали
                            </Text>
                        </Layout>
                        <Layout orientation="vertical" gap="10px">
                            <Button
                                onClick={nextStep} // ✅ Исправлено: без скобок
                                disabled={code.length === 0}
                            >
                                Продолжить
                            </Button>
                        </Layout>
                    </Layout>
                );

            case 1: // номер
                return (
                    <Layout orientation="vertical" gap="30px">
                        <Layout orientation="vertical" gap="10px">
                            <Input
                                variant="display"
                                placeholder="ваш порядковый номер"
                                type="number"
                                value={number}
                                onChange={(e) => setField("number", e.target.value)}
                                autoFocus
                            />
                            <Text>
                                Введите именно тот номер, который у вас по журналу
                            </Text>
                        </Layout>
                        <Layout orientation="vertical" gap="10px">
                            <Button
                                onClick={handleConfirmNumber}
                                disabled={number === '' || parseInt(number) < 1}
                            >
                                Войти
                            </Button>
                            <Button
                                variant="secondary"
                                onClick={backStep}
                            >
                                Назад
                            </Button>
                        </Layout>
                    </Layout>
                );
            default:
                return null;
        }
    };

    return (
        <div>
            {renderCurrentStep()}
        </div>
    );
};

InviteProcess.maxSteps = 2;
export default InviteProcess;