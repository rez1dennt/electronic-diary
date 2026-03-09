import { useCallback } from "react";
import { useModalActions } from '../../../context/modalContext';
import { useModalData } from '../../../hook/useModalData';
import { Layout } from '../../ui/layout/layout.jsx';
import { Text } from '../../ui/text/text.jsx';
import { ButtonStandartPrefab } from '../../ui/Prefabs/prefab.buttons.jsx';
import { DigitView } from '../../ui/DigitView/DigitView';
import { SectionModalDefault_Prefab } from '../../ui/Prefabs/prefab.section';
import { LoadIcon, MaxLogo, TelegramLogo, VKLogo } from '../../ui/icons/icons.jsx';
import { capitalize } from '../../Plugins/Functions.jsx';
import { useConfirmationCheck } from '../../../hook/useConfirmationCheck.jsx';
import { AttemptServiceInstance } from '../../../api/services/attemptService';
import { useAuth } from '../../../hook/useAuth';
import { SessionServiceInstance } from '../../../api/services/sessionService';


const AuthModal = ({ close, step }) => {
    const { nextStep } = useModalActions(); // вперед/назад
    const { getField, setData, getData } = useModalData(); // работа с данными контекста
    const { refresh } = useAuth();

    const handleConfirmed = useCallback(async () => {
        await refresh();
        close?.();
    }, [refresh, close]);

    const handlePlatformAttempt = async (platform) => { // создаем попытку
        try {
            const attempt = await AttemptServiceInstance.createAttempt(platform);

            if (attempt.success && attempt.code != null) { // вносим данные
                setData({
                    ...getData(),
                    code: attempt.code,
                    platform: platform,
                    token: attempt.token
                })

                nextStep();
            }
        } catch (error) {
            console.error('AuthModal error:', error);
            // Можно добавить уведомление об ошибке
        }
    };

    const handleOpen = () => {
        if (getField("token") && getField("platform") === 'telegram') {
            const telegramUrl = `https://telegram.me/journalok_bot?start=${getField("token") }`;
            window.open(telegramUrl, "_blank");
        }
    };

    const handleCode = async (id) => {
        // 1) Если id пустой, спрашиваем через prompt
        if (!id) {
            const input = prompt("Введите ID:");
            if (!input) {
                alert("ID не введён, операция отменена");
                return;
            }
            id = input.trim();
        }

        try {
            // 2) Вызываем API
            const res = await SessionServiceInstance.checkCode(
                getField("platform"),
                getField("token"),
                getField("code"),
                id
            );

            // 3) Показ результата через alert
            if (res?.success) {
                alert(`Код успешно проверен! ID: ${id}`);
            } else {
                alert(`Ошибка проверки кода. ID: ${id}`);
            }
        } catch (err) {
            console.error("Ошибка при checkCode:", err);
            alert("Произошла ошибка при проверке кода");
        }
    };

    useConfirmationCheck( // проверяем попытку (успешна или нет)
        step === 1 ? getField("token") : null, // Передаем токен только на шаге 1
        handleConfirmed
    );



    // контент
    const render = () => {
        switch (step) {
            case 0: // первая страница
                return (
                    
                    <Layout orientation="vertical" className="no-content-view" gap="100px">
                        <SectionModalDefault_Prefab title="Входите через \nлюбимый мессенджер" description="Используйте любой удобный сервис и начинайте выставлять отметки!">
                            <Layout orientation="vertical" gap="8px">
                                <ButtonStandartPrefab icon={<TelegramLogo colored={true}/>} weight="medium" size="small" isCapsule={true} variant="inverted" title="Telegram"
                                    onClick={() => handlePlatformAttempt("telegram")}/>
                                <ButtonStandartPrefab disabled={true} icon={<MaxLogo colored={true}/>} weight="medium" size="small" isCapsule={true} variant="inverted" title="Max"
                                    onClick={() => handlePlatformAttempt("max")}/>
                                <ButtonStandartPrefab disabled={true} icon={<VKLogo colored={true}/>} weight="medium" size="small" isCapsule={true} variant="inverted" title="VK"
                                    onClick={() => handlePlatformAttempt("vk")}/>
                            </Layout>
                        </SectionModalDefault_Prefab>
                    </Layout>
                );
            case 1:
                return (
                    <Layout orientation="vertical" className="no-content-view" gap="100px">
                        <Layout orientation="vertical" gap="15px" className="section__digit">
                            <DigitView code={getField("code")} status={getField("status")}/>
                            <Layout>
                                    <Text dimmed={true}>Только в @</Text>
                                <Text weight="medium" link="https://t.me/metka_app_bot">metka_app_bot</Text>
                            </Layout>
                        </Layout>

                        <SectionModalDefault_Prefab title="Отправьте код" description="Перейдите в нашего бота и отправьте цифры с экрана">
                            <Layout orientation="vertical" gap="8px">
                                <ButtonStandartPrefab onClick={() => handleOpen()} weight="medium" size="small" variant="primary" title={`Перейти в ${capitalize(getField("platform"))}`} />
                                <ButtonStandartPrefab icon={<LoadIcon size="small"/>} weight="medium" size="small" variant="transparent" disabled={true} title="Новый через 5:00" />
                                <ButtonStandartPrefab onClick={() => handleCode()} weight="medium" size="small" variant="transparent" title="DEV: Accept code" />
                            </Layout>
                        </SectionModalDefault_Prefab>
                    </Layout>
                );
            default: // пусто
                return null
        }
    }

    return (
            render()
    )
};

// Устанавливаем количество шагов
AuthModal.maxSteps = 2;

export default AuthModal;
