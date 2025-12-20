// Platforms.jsx (обновленная версия)
import { Layout } from "../../../ui/layout/layout";
import { Button } from "../../../ui/button/button";
import { Text } from "../../../ui/text/text";
import { Pages, usePagedView }  from "../../../ui/PageView/PageView";
import { Input } from "../../../ui/Input/Input";

const Platforms = ({ 
    navigateTo, 
    onPlatformAuth,
    formData = {}, // ← данные из менеджера
    onFormDataUpdate // ← функция обновления
}) => {
    const pagedView = usePagedView(2, 0);
    
    // Обработчик выбора платформы
    const handlePlatformSelect = async (platform) => {
        if (onPlatformAuth) {
            // Симулируем данные платформы
            const platformData = {
                userId: `${platform}_user_${Date.now()}`,
                username: `user_${platform}`,
                firstName: 'Имя',
                lastName: 'Фамилия',
                platform: platform,
                authDate: Math.floor(Date.now() / 1000),
            };
            
            await onPlatformAuth(platform, platformData);
        } else {
            // Старая логика
            navigateTo(`${platform}Callback`);
        }
    };
    
    // Обработчик входа по паролю
    const handlePasswordLogin = () => {
        console.log('Вход по паролю:', formData);
        // TODO: Реальный API вызов
    };
    
    // Обновление полей ввода
    const handleInputChange = (field, value) => {
        if (onFormDataUpdate) {
            onFormDataUpdate(field, value);
        }
    };

    return (
        <Layout orientation="vertical" gap="30px">
            <Pages pagedView={pagedView}>
                {/* Первая страница - платформы */}
                <Layout orientation="vertical" gap="30px">
                    <Layout orientation="vertical" gap="5px">
                        <Text variant="display">Войти с помощью</Text>
                        <Text variant="header" dimmed={true}>
                            Выберите платформу через которую хотите войти
                        </Text>
                    </Layout>

                    <Layout orientation="vertical" gap="10px">
                        <Button variant="glass" onClick={() => handlePlatformSelect('telegram')}>
                            Telegram
                        </Button>
                        <Button variant="glass" onClick={() => handlePlatformSelect('vk')}>
                            ВКонтакте
                        </Button>
                        <Button variant="glass" onClick={() => handlePlatformSelect('max')}>
                            Max
                        </Button>
                    </Layout>
                </Layout>

                {/* Вторая страница - вход по паролю */}
                <Layout orientation="vertical" gap="30px">
                    <Layout orientation="vertical" gap="10px">
                        <Input
                            variant="display"
                            placeholder="Логин или email"
                            type="text"
                            value={formData.email || ''}
                            onChange={(e) => handleInputChange('email', e.target.value)}
                        />
                        <Input
                            variant="display"
                            placeholder="Пароль"
                            type="password"
                            value={formData.password || ''}
                            onChange={(e) => handleInputChange('password', e.target.value)}
                        />
                    </Layout>
                    
                    <Button onClick={handlePasswordLogin}>
                        Войти
                    </Button>
                </Layout>
            </Pages>

            <Layout orientation="vertical" gap="10px">
                <Button variant="transparent" 
                    onClick={() => {
                        if (pagedView.currentPage === 0) {
                            pagedView.goToNext();
                        } else {
                            pagedView.goToPrev();
                        }
                    }}>
                    {pagedView.currentPage === 0 ? 'Войти с паролем' : 'Войти с платформой'}
                </Button>
                <Button variant="transparent" onClick={() => {navigateTo('cantLoginCallback')}}>
                    Не могу войти
                </Button>
            </Layout>
        </Layout>
    );
}

export default Platforms;