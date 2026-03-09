import { useEffect } from "react";
import {ContentView} from "../components/ui/ContentView/ContentView.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";
import { PlusIcon } from "../components/ui/icons/icons.jsx"; // не забудь импорт
import { useNavigate } from "react-router-dom";
import { useModalActions, useModalState } from "../context/modalContext.jsx";
import {Divider} from "../components/ui/Divider/Divider.jsx"

import { CardView } from "../components/ui/CardViewer/cardView.jsx";
import { CardStandartPrefab, CardStandartIconPrefab, CardStandartCapsulePrefab } from "../components/ui/Prefabs/prefab.cards.jsx";

import { useAuth } from "../hook/useAuth.jsx";
import NewGroup from "../components/Modals/NewGroup/NewGroup.jsx";
import { SectionDefaultPrefab } from "../components/ui/Prefabs/prefab.section.jsx";
import AuthCreateModal from "../components/Modals/Auth/Auth.CreateAccount.jsx";
import AuthPasswordModal from "../components/Modals/Auth/Auth.Password.jsx";

const AccountPage = () => {
	const {openModal} = useModalActions();
	const { stack } = useModalState();

	const handleOpenNew = async () => {
		await openModal(NewGroup, {
			role: null,
			subgroups: null,
			students: null,
			ownerStudentId: "",
			groupName: "",
			
			}, {
			title: "Добавить группу",
			showNext: true,
			showBack: true,
			fullscreen: true
			});
	}

	const { groups, isCompleted, isUnlocked } = useAuth();

	const navigate = useNavigate();

	useEffect(() => {
		if (stack.length > 0) return;

		if (!isCompleted) {
			openModal(AuthCreateModal, { username: "", password: "" }, {
				title: "Почти готово",
				disableClose: true,
				fullscreen: true,
			});
			return;
		}

		if (!isUnlocked) {
			openModal(AuthPasswordModal, { password: "" }, {
				title: "Пароль",
				disableClose: true,
				fullscreen: true,
			});
		}
	}, [isCompleted, isUnlocked, openModal, stack.length]);

	return (
		<>
				<ContentView orientation="vertical" isPage={true} hasBlur={false}>
					<Layout orientation="vertical" gap="60px" className="no-content-view">

						<Layout as="section" orientation="vertical" className="section__default no-content-view">
							<SectionDefaultPrefab header="Мои группы" description="Выберите нужную или создайте новую"></SectionDefaultPrefab>
							<CardView scroll={true}>
								{groups?.map(group => (
									<CardStandartPrefab
										title={group.group_name}
										tip={group.group_type === "study" ? "Учебная группа" : "Неизвестная группа"}
										// additionalText={new Date(group.created_at).toLocaleDateString()}
										onClick={() => navigate(`/group/${group.group_uid}`)}
									/>
								))}
{/* 
								<CardStandartPrefab
									title="Тест группы"
									tip="только при выключенном groupprovider"
									onClick={() => navigate(`/group/:groupId/`)}
								/> */}

								<CardStandartIconPrefab
									title="Добавить"
									icon = {<PlusIcon />}
									tip="Новая группа"
									onClick={() => handleOpenNew()}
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
		</>
	);
};

export default AccountPage;
