import React, { useEffect } from 'react';
import { useModalActions } from '../../../context/modalContext';
import { useModalData } from '../../../hook/useModalData';
import { InviteServiceInstance } from '../../../api/services/inviteService.jsx';
import { DatabaseManager } from '../../Plugins/Storage/DatabaseManager.jsx';
// import { decryptKeyWithPassword } from '../../../api/services/cryptoService.jsx';
import { Layout } from '../../ui/layout/layout.jsx';
import { Text } from '../../ui/text/text.jsx';
import { Button } from '../../ui/button/button.jsx';
import { Input } from '../../ui/Input/Input.jsx';
import { CheckerRequirements, Requirement } from '../../ui/CheckerReuirements/CheckerRequirements.jsx';
import { useParams } from 'react-router-dom';


const InviteCreate = ({ data, close, step, maxSteps }) => {
    const { nextStep, backStep } = useModalActions();
    const { getData, setData, getField, setField } = useModalData();
    const getGroupIdFromURL = () => {
        const path = window.location.pathname;
        // Пример: /group/39342494283829-242/MyGroup
        const match = path.match(/\/group\/([^\/]+)/);
        return match ? match[1] : null;
    };

    const id = getGroupIdFromURL();

    // Инициализация данных при первом рендере
    useEffect(() => {
        const currentData = getData() || {};
        if (!currentData.initialized) {
            setData({
                initialized: true,
                code: '',
                token: '',
                salt: '',
            });
        }
    }, []);

    const updateRegistrationData = (field, value) => {
        setField(field, value);
    };

    const handleStartContinue = () => {
        nextStep();
    };

    const handleConfirmCode = async () => {
        const code = getField('code');

        if (code.length > 0) {
            try {

                const result = await InviteServiceInstance.createInvite({
                    group_uid: id,  // передаем как свойство объекта
                    code: code       // передаем как свойство объекта
                });

                if (result.success && !result.isFailed) {

                    setData({
                        ...getData(),       // сохраняем существующие поля
                        token: result.token,
                        salt: result.salt
                    });

                    console.log(result.token)
                    nextStep();

                } else {
                    console.error("Ошибка создания приглашения:", result.error);
                }
            } catch (err) {
                console.error("❌ Ошибка создания приглашения:", err);
            }
        }
    };

    const handleSendLink = async () => {
        const { protocol, hostname, port } = window.location;
        const link = `${protocol}//${hostname}:${port}/invite/${getField('token')}?salt=${encodeURIComponent(getField('salt'))}`

        try {
            // Проверяем поддержку Clipboard API
            if (!navigator.clipboard) {
                throw new Error('Clipboard API не поддерживается');
            }

            // Копируем ссылку в буфер
            await navigator.clipboard.writeText(link);

            console.log('Ссылка скопирована:', link);
        } catch (error) {
            console.error('Ошибка копирования:', error);

            // Fallback метод для старых браузеров
            return copyLinkFallback(url);
        }
    }

    // Рендер текущего шага
    const renderCurrentStep = () => {
        switch (step) {
            case 0: // Начальный экран
                return (
                    <Layout orientation="vertical" gap="30px">
                        <Layout orientation="vertical" gap="10px">
                            <Text variant="display">
                                Никого нет
                            </Text>
                            <Text marginBottom="30px" color="var(--color-gray)" variant="title">
                                Создайте ссылку для входа в группу
                            </Text>
                        </Layout>

                        <Layout orientation="vertical" gap="10px">
                            <Button onClick={handleStartContinue}>
                                Продолжить
                            </Button>

                            <Button onClick={handleStartContinue} disabled={true}>
                                Закрыть доступ
                            </Button>
                        </Layout>
                    </Layout>
                );

            case 1: // код
                return (
                    <Layout orientation="vertical" gap="30px">
                        <Layout orientation="vertical" gap="10px">
                            <Input
                                variant="display"
                                placeholder="придумайте код"
                                type="text"
                                value={getField('code')}
                                onChange={(e) => {
                                    updateRegistrationData("code", e.target.value);
                                }}
                                autoFocus
                            />

                            <Text>
                                Сообщайте его только тем, с кем делитесь ссылкой на вход
                            </Text>
                        </Layout>

                        <Layout orientation="vertical" gap="10px">
                            <Button
                                onClick={handleConfirmCode}
                                disabled={!getField('code').length > 0}
                            >
                                Продолжить
                            </Button>
                        </Layout>
                    </Layout>
                );

            case 2: // ссылка
                return (
                    <Layout orientation="vertical" gap="30px">
                        <Layout orientation="vertical" gap="10px">
                            <Text variant="display">
                                Ссылка готова
                            </Text>
                            <Text marginBottom="30px" color="var(--color-gray)" variant="title">
                                Пришлите ее своим одногруппникам вместе с вашим кодом
                            </Text>
                        </Layout>

                        <Layout orientation="vertical" gap="10px">
                            <Button onClick={handleSendLink}>
                                Поделиться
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

// Устанавливаем количество шагов
InviteCreate.maxSteps = 3;

export default InviteCreate;