import {CardStandart} from "../components/ui/card/card.jsx";
import {CardView} from "../components/ui/cardView/cardView.jsx";
import {ContentView} from "../components/ui/ContentView/ContentView.jsx";
import {Text} from "../components/ui/text/text.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";
import { PlusIcon } from "../components/ui/icons/icons.jsx"; // не забудь импорт

import { useNavigate } from "react-router-dom";
import { useState } from "react";
import AddingGroup from "../components/Modals/AddingGroup/AddingGroup.jsx";
import ModalCreatingAccount from "../components/Modals/CreatingAccount/CreatingAccount.General.jsx";

const AccountPage = () => {

	const [addGroup, setAddGroup] = useState(false);

	const navigate = useNavigate();
	const handleTestGroup = () => navigate("/group/:groupId/");


	return (
		<>
			<ContentView orientation="vertical" isPage={true}>
				<Layout orientation="vertical" gap="10px">
					<Text>2 группы</Text>
					<Text>Мои группы</Text>
					<CardView  >
						<CardStandart
							title="TJ-60"
							additionalText="21 октября 2025"
							onClick={handleTestGroup}
						/>
						<CardStandart
							title={
								<Layout orientation="horizontal" align="center" gap="5px">
									<PlusIcon />
									<Text variant="title">Добавить</Text>
								</Layout>
							}
							additionalText="Новая группа"
							onClick={() => setAddGroup(true)}
						/>
					</CardView>
					
					<Text variant= "header">Обо мне</Text>
					
					<CardView>
						<CardStandart
						title="login"
						additionalText="password"
						/>
					</CardView>
					
					
					<Text variant= "header">Привязанные входы</Text>
					<CardView>
						<CardStandart
						title= "Telegram"
						additionalText= "@username"
						/>
						<CardStandart
							title= "VK ID"
							additionalText= "@username"
						/>
						<CardStandart
							title= "Max"
							additionalText= "@username"
						/>
						<CardStandart
							title= "УлГТУ"
							additionalText= "@username"
						/>
					</CardView>
				</Layout>
			</ContentView>

			<AddingGroup open={addGroup} onClose={() => setAddGroup(false)}/>

			<ModalCreatingAccount open={true}></ModalCreatingAccount>
		</>
	);
};

export default AccountPage;
