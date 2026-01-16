import {useNavigate} from "react-router-dom";
import {CardStandart} from "../components/ui/card/card.jsx";
import {CardView} from "../components/ui/cardView/cardView.jsx";
import {ContentView} from "../components/ui/ContentView/ContentView.jsx";
import {ArrowRightIcon} from "../components/ui/icons/icons.jsx";
import {Layout} from "../components/ui/layout/layout.jsx";
import {Text} from "../components/ui/text/text.jsx";
import InviteCreate from "../components/Modals/Invite/Invite.General.jsx";
import { useModalActions } from "../context/modalContext.jsx";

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
	
	<ContentView orientation="vertical" className=" GroupPage no-content-view"  isPage={true}  >
	<Layout orientation="vertical" marginBottom = "40px"  >
	<Text marginBottom = "20px" variant="header">Моя группа</Text>
		<CardView className= "PersonalCardList__cards"   >
			<CardStandart marginLeft = "0"
				title="Студенты" 
				onClick = {handleSubjectsPageClick}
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
	</Layout>
		
		<Layout orientation="vertical"  marginBottom = "20px" >
			<Text marginBottom = "15px" variant="header">Документы</Text>
			<Layout color = "var(--color-gray)" marginBottom = "20px" align = "center" gap = "15px">
				<Text  variant="body">Больничные</Text>
				<Text variant="body">2</Text>
			</Layout>
			
			<CardView orientation="vertical" >
				<CardStandart title="Айсин Рамиль" additionalText= "С 21 декабря"/>
				<CardStandart title="Архипова Полина" additionalText= "С 29 декабря"/>
			
			</CardView>
		
		</Layout>
		
		<Layout orientation="vertical" marginBottom = "60px"  >
			<Text marginBottom = "20px" variant="body">Освобождения</Text>
			<CardView  orientation="vertical" >
				<CardStandart
				title="Аникина Дарья"
				additionalText= "21-24 декабря "
				/>
			</CardView>
		</Layout>
		
		<Layout orientation="vertical" marginBottom = "40px"  >
			<Text marginBottom = "20px" variant="header">Модераторы</Text>
			<CardView scroll = {true} >
				<CardStandart marginLeft = "0"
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
		<Layout orientation="vertical" >
		<Text marginBottom = "20px" variant="header">Подгруппы</Text>
			<CardView  orientation="vertical" >
				<CardStandart
				title= "Первая подгруппа"
				additionalText="15 человек"
				/>
				<CardStandart
					title= "Вторая подгруппа"
					additionalText="15 человек"
				/>
			</CardView>
      <Layout marginTop = "60px" maxWidth = "589px"  orientation="vertical" >
        <Layout   space_between={true} >
          <Layout align = "center"  gap = "10px">
            <Text variant="header">Студенты</Text>
            <Text>30</Text>
          </Layout>
          <ArrowRightIcon size = "small"/>
        
        </Layout>
        <Layout  space_between={true} >
          <Layout align = "center"  gap = "10px">
            <Text variant="header">Сервисы</Text>
            <Text>3</Text>
          </Layout>
          <ArrowRightIcon size = "small"/>
        
        </Layout>
        <Layout  space_between={true} >
          <Layout align = "center"  gap = "10px">
            <Text variant="header">Дисциплины</Text>
            <Text>32</Text>
          </Layout>
          <ArrowRightIcon size = "small"/>
        </Layout>
      </Layout>
     
      
    
		</Layout>
	</ContentView>
)
}

export default GroupPage;