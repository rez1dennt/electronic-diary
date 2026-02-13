import { useModalActions } from '../../../context/modalContext';
import { useModalData } from '../../../hook/useModalData';
import { Layout } from '../../ui/layout/layout.jsx';
import { Text } from '../../ui/text/text.jsx';
import { ButtonStandartPrefab } from '../../ui/Prefabs/prefab.buttons.jsx';
import { InputSuggestionsProvider } from '../../../context/InputSuggestionsContext.jsx';
import { DigitView } from '../../ui/DigitView/DigitView';
import { SectionModalDefault_Prefab } from '../../ui/Prefabs/prefab.section';
import { LoadIcon, MaxLogo, TelegramLogo, VKLogo } from '../../ui/icons/icons.jsx';
import { capitalize } from '../../Plugins/Functions.jsx';
import { AuthServiceInstance } from '../../../api/services/authService.jsx';
import { DatabaseManager } from '../../Plugins/Storage/DatabaseManager.jsx';
import { useConfirmationCheck } from '../../../hook/useConfirmationCheck.jsx';
import AuthCreateModal from './Auth.CreateAccount.jsx';


const AuthModal = ({ close, step }) => {
    const { nextStep, replaceModal } = useModalActions(); // вперед/назад
    const { getField, setData, getData } = useModalData(); // работа с данными контекста

    const handlePlatformAuth = async (platform) => {
        try {
            // Проверяем сессию
            // const token = CookieManager.get("session_token") || -1;
            const token = await DatabaseManager.get("keys", "session_token") || -1;
            const res = await AuthServiceInstance.checkSession(token, platform);

            if (res.success && !res.needsCode) {
                // Если не нужен код, сразу переходим в аккаунт
                window.location.href = '/account';
                close();
            } else if (res.needsCode) {

                setData({
                    ...getData(),
                    code: res.code,
                    platform: platform,
                    token: res.token
                })

                // Переходим к шагу с кодом
                if (res.code != null) {
                    nextStep();
                }
            }
        } catch (error) {
            console.error('Auth error:', error);
            // Можно добавить уведомление об ошибке
        }
    };

    const handleOpen = () => {
        if (getField("token") && getField("platform") === 'telegram') {
            const telegramUrl = `https://telegram.me/journalok_bot?start=${getField("token") }`;
            window.open(telegramUrl, "_blank");
        }
    };

    useConfirmationCheck(
        step === 1 ? getField("token") : null, // Передаем токен только на шаге 1
        async () => {
            replaceModal(AuthCreateModal, { name: "", password: "" }, {
                title: "Почти готово",
                disableClose: true,
                fullscreen: true
            })
        },
        async () => {
            window.location.href = '/account';
            close();
        }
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
                                    onClick={() => handlePlatformAuth("telegram")}/>
                                <ButtonStandartPrefab disabled={true} icon={<MaxLogo colored={true}/>} weight="medium" size="small" isCapsule={true} variant="inverted" title="Max"
                                    onClick={() => handlePlatformAuth("max")}/>
                                <ButtonStandartPrefab disabled={true} icon={<VKLogo colored={true}/>} weight="medium" size="small" isCapsule={true} variant="inverted" title="VK"
                                    onClick={() => handlePlatformAuth("vk")}/>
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
                            </Layout>
                        </SectionModalDefault_Prefab>
                    </Layout>
                );
            default: // пусто
                return null
        }
    }

    return (
        <InputSuggestionsProvider>
            {render()}
        </InputSuggestionsProvider>
    )
};

// Устанавливаем количество шагов
AuthModal.maxSteps = 2;

export default AuthModal;
