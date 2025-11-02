import "./AdminPanelNav.scss"
import {Button} from "../../ui/button/button.jsx";
import {CardWithDropdown} from "../ CardWithDropdown/CardWithDropdown.jsx"; // Только CardWithDropdown
import {CardView} from "../../ui/cardView/cardView.jsx";
import {ArrowLeftIcon, SettingsIcon, TrashIcon, UserIcon, CheckIcon, CrownIcon, SelectIcon} from "../../ui/icons/icons.jsx";
import {Layout} from "../../ui/layout/layout.jsx";

export const AdminPanelNav = () => {
	
	// Общие элементы dropdown меню
	const commonDropdownItems = [
		{
			label: "Настройка",
			icon: <SettingsIcon size="small" />,
			onClick: () => console.log("Настройка")
		},
		{
			label: "Администратор",
			icon: <UserIcon size="small" />,
			onClick: () => console.log("Администратор")
		},
		{
			label: "Отсутствие",
			icon: <TrashIcon size="small" />,
			onClick: () => console.log("Отсутствие")
		}
	];
	
	// Специфичные dropdown для разных карточек
	const archipovaDropdownItems = [
		...commonDropdownItems,
		{
			label: "Особые права",
			icon: <CrownIcon size="small" />,
			onClick: () => console.log("Особые права для Архиповой")
		}
	];
	
	const aisinDropdownItems = [
		...commonDropdownItems,
		{
			label: "Статистика",
			icon: <CheckIcon size="small" />,
			onClick: () => console.log("Статистика Айсина")
		}
	];
	
	const ordinaryStudentDropdownItems = [
		...commonDropdownItems,
		{
			label: "Перевести",
			icon: <CheckIcon size="small" />,
			onClick: () => console.log("Перевести студента")
		}
	];
	
	return (
		<div className="AdminPanel">
			<div className="container">
				<div className="AdminPanel__content">
					<Layout space_between={true}>
						<Layout gap="10px">
							<Button variant="border" borderRadiusVariant="capsule">Добавить студента</Button>
							<Button variant="border" borderRadiusVariant="capsule">Файл имен</Button>
						</Layout>
						<Button variant="border" borderRadiusVariant="capsule">Приглашения</Button>
					</Layout>
					
					<CardView className="AdminPanel__card-view">
						{/* Все карточки теперь с dropdown */}
						
						{/* Карточка 1 */}
						<CardWithDropdown
							title="Айсин Рамиль"
							children="1 п/г"
							dropdownItems={aisinDropdownItems}
							icon={<CheckIcon color="blue" size="small" />}
						/>
						
						{/* Карточка 2 */}
						<CardWithDropdown
							title="Айсин Рамиль"
							children="1 п/г"
							dropdownItems={aisinDropdownItems}
							icon={<CheckIcon color="blue" size="small" />}
						/>
						
						{/* Карточка 3 (Архипова Полина) */}
						<CardWithDropdown
							title="Архипова Полина"
							children="1 п/г"
							dropdownItems={archipovaDropdownItems}
							icon={<CheckIcon color="green" size="small" />}
						/>
						
						{/* Карточка 4 */}
						<CardWithDropdown
							title="Айсин Рамиль"
							children="1 п/г"
							dropdownItems={aisinDropdownItems}
							icon={<CheckIcon color="blue" size="small" />}
						/>
						
					
						
					</CardView>
					
					<div className="AdminPanel__bottom">
						<Button variant="transparent" icon={<SelectIcon></SelectIcon>}>Выбрать</Button>
					</div>
					
					<Layout className="AdminPanel__back">
						<Button variant="transparent" icon={<ArrowLeftIcon/>}>Назад</Button>
					</Layout>
				</div>
			</div>
		</div>
	)
}