import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CardStandart } from '../components/ui/card/card.jsx';
import { CardView } from '../components/ui/cardView/cardView.jsx';
import { ContentView } from '../components/ui/ContentView/ContentView.jsx';
import { Text } from '../components/ui/text/text.jsx';
import { Layout } from '../components/ui/layout/layout.jsx';
import { PlusIcon } from '../components/ui/icons/icons.jsx';
import { Button } from '../components/ui/button/button.jsx';
import { hasAccountKey, clearAccountKey } from '../api/utils/crypto.jsx';

const AccountPage = () => {
	const navigate = useNavigate();
	const [loading, setLoading] = useState(true);
	const [account, setAccount] = useState(null);
	const [groups, setGroups] = useState([]);
	const [error, setError] = useState('');
	
	useEffect(() => {
		checkAuthAndLoadData();
	}, []);
	
	const checkAuthAndLoadData = async () => {
		try {
			const token = localStorage.getItem('auth_token') ||
				document.cookie.split('; ').find(row => row.startsWith('auth_token='))?.split('=')[1];
			
			if (!token || !hasAccountKey()) {
				navigate('/');
				return;
			}
			
			const accountResponse = await fetch('/api/auth/session', {
				headers: { 'Authorization': `Bearer ${token}` }
			});
			
			if (!accountResponse.ok) throw new Error('Сессия истекла');
			
			const accountData = await accountResponse.json();
			setAccount(accountData.account);
			
			const groupsResponse = await fetch('/api/groups', {
				headers: { 'Authorization': `Bearer ${token}` }
			});
			
			if (groupsResponse.ok) {
				const groupsData = await groupsResponse.json();
				setGroups(groupsData.groups || []);
			}
		} catch (err) {
			console.error('Error loading account:', err);
			setError(err.message);
			clearAccountKey();
			localStorage.removeItem('auth_token');
			navigate('/');
		} finally {
			setLoading(false);
		}
	};
	
	const handleLogout = async () => {
		try {
			const token = localStorage.getItem('auth_token');
			await fetch('/api/auth/logout', {
				method: 'POST',
				headers: { 'Authorization': `Bearer ${token}` }
			});
		} catch (err) {
			console.error('Logout error:', err);
		} finally {
			clearAccountKey();
			localStorage.removeItem('auth_token');
			document.cookie = 'auth_token=; path=/; max-age=0';
			navigate('/');
		}
	};
	
	const getProviderIcon = (platform) => {
		const icons = { telegram: '✈️', vk: '🔵', google: '🌐' };
		return icons[platform] || '🔗';
	};
	
	if (loading) {
		return (
			<ContentView orientation="vertical" isPage={true}>
				<Layout orientation="vertical" alignItems="center" justifyContent="center" style={{ minHeight: '50vh' }}>
					<Text variant="body" dimmed>Загрузка...</Text>
				</Layout>
			</ContentView>
		);
	}
	
	if (error) {
		return (
			<ContentView orientation="vertical" isPage={true}>
				<Layout orientation="vertical" gap="20px" alignItems="center" justifyContent="center" style={{ minHeight: '50vh' }}>
					<Text variant="body" dimmed>Ошибка: {error}</Text>
					<Button onClick={() => navigate('/')}>На главную</Button>
				</Layout>
			</ContentView>
		);
	}
	
	return (
		<ContentView orientation="vertical" isPage={true}>
			<Layout orientation="vertical" gap="30px">
				<Layout orientation="vertical" gap="10px">
					<Text variant="title" dimmed>
						{groups.length} {groups.length === 1 ? 'группа' : groups.length < 5 ? 'группы' : 'групп'}
					</Text>
					<Text variant="header">Мои группы</Text>
					<CardView>
						{groups.map((group) => (
							<CardStandart
								key={group.group_uid}
								title={group.group_name}
								additionalText={new Date(group.created_at).toLocaleDateString('ru-RU')}
								onClick={() => navigate(`/group/${group.group_uid}`)}
							/>
						))}
						<CardStandart
							title={
								<Layout orientation="horizontal" alignItems="center" gap="5px">
									<PlusIcon />
									<Text variant="title">Добавить</Text>
								</Layout>
							}
							additionalText="Новая группа"
						/>
					</CardView>
				</Layout>
				
				<Layout orientation="vertical" gap="10px">
					<Text variant="header">Обо мне</Text>
					<CardView>
						<CardStandart title={account?.username || 'Username'} additionalText="Никнейм" />
						<CardStandart title="••••••••" additionalText="Пароль для шифрования" />
						<CardStandart
							title={`Создан ${new Date(account?.created_at).toLocaleDateString('ru-RU')}`}
							additionalText={`Последний вход: ${account?.last_login ? new Date(account.last_login).toLocaleDateString('ru-RU') : 'Неизвестно'}`}
						/>
					</CardView>
				</Layout>
				
				<Layout orientation="vertical" gap="10px">
					<Text variant="header">Привязанные входы</Text>
					<CardView>
						{account?.providers?.length > 0 ? (
							account.providers.map((provider, index) => (
								<CardStandart
									key={index}
									title={
										<Layout orientation="horizontal" alignItems="center" gap="5px">
											<span>{getProviderIcon(provider.platform)}</span>
											<Text variant="title">
												{provider.platform === 'telegram' ? 'Telegram' :
													provider.platform === 'vk' ? 'VK' :
														provider.platform === 'google' ? 'Google' : provider.platform}
											</Text>
										</Layout>
									}
									additionalText={provider.display_name || 'Привязан'}
								/>
							))
						) : (
							<CardStandart title="Нет привязанных входов" additionalText="Добавьте OAuth провайдер" />
						)}
						{account?.providers?.length < 3 && (
							<CardStandart
								title={
									<Layout orientation="horizontal" alignItems="center" gap="5px">
										<PlusIcon />
										<Text variant="title">Добавить</Text>
									</Layout>
								}
								additionalText="Новый способ входа"
							/>
						)}
					</CardView>
				</Layout>
				
				<Button variant="error" onClick={handleLogout}>Выйти из аккаунта</Button>
			</Layout>
		</ContentView>
	);
};

export default AccountPage;