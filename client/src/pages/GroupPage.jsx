import { useNavigate } from "react-router-dom";
import { CardStandart } from "../components/ui/card/card.jsx";
import { CardView } from "../components/ui/cardView/cardView.jsx";
import { ContentView } from "../components/ui/ContentView/ContentView.jsx";
import { ArrowRightIcon } from "../components/ui/icons/icons.jsx";
import { Layout } from "../components/ui/layout/layout.jsx";
import { Text } from "../components/ui/text/text.jsx";
import InviteCreate from "../components/Modals/Invite/Invite.General.jsx";
import { useModalActions } from "../context/modalContext.jsx";
import { SectionCountPrefab } from "../components/ui/Prefabs/prefab.section.jsx";
import { MetaText } from "../components/ui/TextMeta/TextMeta.jsx";
import {Divider} from "../components/ui/Divider/Divider.jsx"
import { ForwardCountLinkHeader } from "../components/ui/Prefabs/prefab.elements.jsx";

const GroupPage = () => {
	const { openModal } = useModalActions();

	const navigate = useNavigate();

	const handleSubjectsPageClick = () => {
		navigate('/group/:groupId/grades');
	}

	const openInvite = async () => {
		await openModal(InviteCreate, {}, {
			title: 'Пригласить',
			showBack: true,
			showNext: true
		});
	};

	return (

		<ContentView orientation="vertical" className="no-content-view" isPage={true} gap="60px">
			<Layout orientation="vertical" gap="60px">
				<CardView className="PersonalCardList__cards"   >
					<CardStandart marginLeft="0"
						title="Студенты"
						onClick={handleSubjectsPageClick}
						additionalText="25 из 30"
					/>
					<CardStandart
						title="Приглашения"
						additionalText="2 заявки"
						onClick={openInvite}
					/>
					<CardStandart
						title="Создать"
						additionalText="Активность документ"

					/>
					<CardStandart
						title="Активности"
						additionalText="Приглашения Опросы Задания"

					/>
					<CardStandart
						title="Отметки"
						additionalText="Выставить студентам"

					/>
					<CardStandart
						title="Отчеты"
						additionalText="Отметки Посещения"

					/>
				</CardView>

				<Divider/>
			</Layout>

			{/** documents */}

			<Layout as="section" orientation="vertical" className="section__default">
				{/* <Text marginBottom="15px" variant="header">Документы</Text> */}
				<SectionCountPrefab header="Документы" count="2" navigate="/documents"/>

				<Layout align="center" gap="5px">
					<MetaText size="caption">Больничные</MetaText>
					<MetaText size="caption">2</MetaText>
				</Layout>

				<CardView orientation="vertical" >
					<CardStandart title="Айсин Рамиль" additionalText="С 21 декабря" />
					<CardStandart title="Архипова Полина" additionalText="С 29 декабря" />

				</CardView>

			</Layout>

			{/** moderators */}

			<Layout as="section" orientation="vertical" className="section__default">
				<SectionCountPrefab header="Модераторы" count="3" navigate="/moderator"/>
				<CardView scroll={true} >
					<CardStandart marginLeft="0"
						title="Архипова Полина"
						additionalText="Все"
						element="3 права"
					/>
					<CardStandart
						title="Шмыглев Иван"
						additionalText="2 п/г"
						element="2 права"
					/>
				</CardView>
			</Layout>

			{/** subgroups */}
			<Layout as="section" orientation="vertical" className="section__default">
				<SectionCountPrefab header="Подгруппы" count="2" navigate="/subgroup"/>
				<CardView orientation="vertical" >
					<CardStandart
						title="Первая подгруппа"
						additionalText="15 человек"
					/>
					<CardStandart
						title="Вторая подгруппа"
						additionalText="15 человек"
					/>
				</CardView>
			</Layout>

			{/** forward links */}
			<Layout as="section" orientation="vertical" className="section__default" gap="30px">
				<ForwardCountLinkHeader name="Студенты" count="30"/>
				<ForwardCountLinkHeader name="Сервисы" count="5"/>
				<ForwardCountLinkHeader name="Дисциплины" count="15"/>
			</Layout>
		</ContentView>
	)
}

export default GroupPage;