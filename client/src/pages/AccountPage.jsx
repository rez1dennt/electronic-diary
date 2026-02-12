import {CardStandart} from "../components/ui/card/card.jsx";
// import {CardView} from "../components/ui/cardView/cardView.jsx";
import {ContentView} from "../components/ui/ContentView/ContentView.jsx";
import {Text} from "../components/ui/text/text.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";
import { PlusIcon } from "../components/ui/icons/icons.jsx"; // не забудь импорт
import { AccountServiceInstance } from "../api/services/accountService.jsx";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import AddingGroup from "../components/Modals/AddingGroup/AddingGroup.jsx";
import ModalCreatingAccount from "../components/Modals/CreatingAccount/CreatingAccount.General.jsx";
import { GroupServiceInstance } from "../api/services/groupService.jsx";
import { DatabaseManager } from "../components/Plugins/Storage/DatabaseManager.jsx";
import GetPassword from "../components/Modals/GetPassword/GetPassword.General.jsx";
import { useModalActions } from "../context/modalContext.jsx";
import {Divider} from "../components/ui/Divider/Divider.jsx"

import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { CardStandartPrefab, CardStandartIconPrefab, CardStandartCapsulePrefab } from "../components/ui/Prefabs/prefab.cards.jsx";

import {SectionDefaultPrefab} from "../components/ui/Prefabs/prefab.section.jsx";
import ModalLogin from "../components/Modals/Auth/ModalLogin.General.jsx";

const AccountPage = () => {
	const [addGroup, setAddGroup] = useState(false);
	const [showRegistration, setShowRegistration] = useState(false);
	const { openModal } = useModalActions();

	const [openGetPassword, setOpenGetPassword] = useState(false);

	const [groups, setGroups] = useState([]); 


	useEffect(() => {
		const handleRegistration = async () => {
			try {
				const res = await AccountServiceInstance.getDataBySession();

				if (!res?.success) null;

				if (res.is_completed === 0) {
					// openModal(ModalCreatingAccount, {}, {
					// 	title: 'Завершение регистрации',
					// 	showBack: true,
					// 	showNext: false
					// });
					// window.location.href = '/login';
				}
				else {

					setShowRegistration(false);

					const key = await DatabaseManager.get("data", "private_key")

					if (!key) {
						setOpenGetPassword(true)
					}

					const groupsRes = await GroupServiceInstance.getAllGroups();
					
					if (groupsRes?.success && Array.isArray(groupsRes.groups)) {
						setGroups(groupsRes.groups);
					}
				}
			} catch (error) {
				console.error("Ошибка при получении данных:", error);
			}
		};

		handleRegistration();
	}, []);


	const navigate = useNavigate();

	return (
		<>
			{!showRegistration && (<>
				<ContentView orientation="vertical" isPage={true} hasBlur={false}>
					<Layout orientation="vertical" gap="60px" className="no-content-view">

						<Layout as="section" orientation="vertical" className="section__default no-content-view">
							<SectionDefaultPrefab header="Мои группы" description="Выберите нужную или создайте новую"></SectionDefaultPrefab>
							<CardView scroll={true}>
								{groups.map(group => (
									<CardStandartPrefab
										title={group.slice(8)}
										// additionalText={new Date(group.created_at).toLocaleDateString()}
										onClick={() => navigate(`/group/${group}`)}
									/>
								))}

								<CardStandartPrefab
									title="Тест группы"
									tip="только при выключенном groupprovider"
									onClick={() => navigate(`/group/:groupId/`)}
								/>

								<CardStandartIconPrefab
									title="Добавить"
									icon = {<PlusIcon />}
									tip="Новая группа"
									onClick={() => setAddGroup(true)}
								/>
							</CardView>
						</Layout>

						<Divider/>
						
						<Layout as="section" orientation="vertical" className="section__default">
							<SectionDefaultPrefab header="Платформы" description="Откуда выполнен вход"></SectionDefaultPrefab>
							
							<CardView orientation="vertical">
								<CardStandartCapsulePrefab
								title= "Telegram"
								tip= "@username"
								/>

								<CardStandartCapsulePrefab
								title= "VK"
								tip= "@username"
								/>
							</CardView>
						</Layout>

					</Layout>
				</ContentView>
			

			<AddingGroup open={addGroup} onClose={() => setAddGroup(false)}/>
				</>
			)}

			<GetPassword open={openGetPassword} onClose={() => setOpenGetPassword(false)}></GetPassword>
		</>
	);
};

export default AccountPage;
