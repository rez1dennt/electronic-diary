import {Button} from "../../ui/button/button.jsx";
import {LockIcon} from "../../ui/icons/icons.jsx";
import {Text} from "../../ui/text/text.jsx";

export const ModalsConfig = {
	fileName: {
		title: "Файл имен",
		description: "Все фамилии хранятся у вас на устройстве",
		buttonText: "Сделать копию",
		type: "success"
	},
	accountError: {
		title: "Вы ошиблись?",
		description: "Данный аккаунт уже занят кем-то",
		buttonText: "Сообщить об ошибке",
		type: "error"
	},
	fileNotFound: {
		title: "Файл не найден",
		description: "Фамилии стали неизвестны,видимо вы очистили кэш",
		buttonText: "Загрузить",
		type: "error"
	},
	loading: {
		title: "Океемся",
		description: "Может занять немного времени",
		type: "info",
		showButton: false,
		showCloseIcon: true,
	},
	requestSent: {
		title: "Заявка отправлена",
		description: "Через некоторое время вам придет уведомление о результате",
		type: "success",
		showButton: false
	},
	groupInvite: {
		title: "Вас приглашают в группу",
		description: "Приглашение  группу по ссылке",
		descriptionColor: "var(--color-gray)",
		buttonText: "Продолжить",
		buttonVariant: "primary",
		showCloseIcon: true,
	},
	linkExpired: {
		title: "Ссылка не работает",
		description: "Запросите новую для входа",
		buttonText: "Выйти",
		buttonVariant: "glass",
		showCloseIcon: true,
		
	},
	groupPassword: {
		title: "Введите пароль",
		description: "Для входа требуется пароль группы",
		buttonText: "Предложить",
		buttonVariant: "primary",
		showCloseIcon: true,
		type: "info",
	},
	PersonalData: {
		title: "Привет!",
		description: (
			<div>
				<Text variant="display" style={{color: 'var(--color-gray)'}}>
					Перед использованием <br/>
					нашего сервиса просим изучить{" "}
				</Text>
				<span style={{textDecoration: "underline"}}>
        обработку персональных данных
      </span>
			</div>
		),
		buttonText: "Продолжить",
		buttonVariant: "primary",
		showCloseIcon: false,
		extraHeaderContent: (
			<Text
				variant="body"
				style={{cursor: 'pointer',}}
			>
				Удалить мои данные
			</Text>
		)
		
	},
	processPersonalData: {
		title: "Точно прочитали?",
		description: (
			<div>
				<Text variant="header" style={{color: 'var(--color-gray)'}}>
					Перед использованием <br/>
					нашего сервиса просим изучить{" "}
				</Text>
				<span style={{textDecoration: "underline"}}>
        обработку персональных данных
      </span>
			</div>
		),
		buttonText: "Точно!",
		buttonVariant: "primary",
		showCloseIcon: false,
		extraHeaderContent: (
			<Text
				variant="body"
				style={{cursor: 'pointer',}}
			>
				Удалить мои данные
			</Text>
		),
		
		contentAfterButton: (
			<Text variant="body" style={{color: 'var(--color-gray)', justifyContent: 'center'}}>
				После нажатия Вы автоматически <br/> подтверждаете, что принимаете ее
			</Text>
		),
	},
	
	inviteModalFirst: {
		title: "26 из 30",
		description: (<Text variant="header"  style = {{color: "var(--color-gray)"}} >Студентов зашло по вашей ссылке </Text>),
		buttonText: "Поделиться",
		buttonVariant: "primary",
		showCloseIcon: true,
		contentAfterButton: (
			<Button variant="border" style = {{width: "100%"}} textColor= "red">Закрыть вход</Button>
		)
	},
	inviteModalSecond: {
		title: ( <Text style = {{ flexDirection : "row", alignItems : "center"}} gap = "15px" variant="display" > <LockIcon color = "inherit"/> 26 из 30</Text>),
		description: (<Text variant="header"  style = {{color: "var(--color-gray)"}} >Студентов зашло по вашей ссылке </Text>),
		buttonText: "Открыть вход",
		buttonVariant: "primary",
		showCloseIcon: true,
		contentAfterButton: (
			<Button variant="border" style = {{width: "100%"}} >Поделиться</Button>
		)
	}
};