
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
};