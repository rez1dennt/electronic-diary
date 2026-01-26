import { ButtonStandartPrefab } from "../../ui/Prefabs/prefab.buttons.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {VirtualKeyboardView} from "../../ui/VirtualKeyboardView/VirtualKeyboardView.jsx";

export const GradesKeyboard = ({ onSelectGrade }) => {
	return (
		<VirtualKeyboardView>
			<Layout>
				<ButtonStandartPrefab size="small" title="Отлично" variant="inverted" onClick={() => onSelectGrade("5")}/>
				<ButtonStandartPrefab size="small" title="Хорошо" variant="inverted" onClick={() => onSelectGrade("4")}/>
			</Layout>
			
			<Layout>
				<ButtonStandartPrefab size="small" title="Тройка" variant="inverted" onClick={() => onSelectGrade("3")}/>
				<ButtonStandartPrefab size="small" title="Плохо" variant="inverted" onClick={() => onSelectGrade("2")}/>
			</Layout>

			<Layout>
				<ButtonStandartPrefab size="small" title="Зачет" variant="inverted" onClick={() => onSelectGrade("з")}/>
				<ButtonStandartPrefab size="small" title="Не зачет" variant="inverted" onClick={() => onSelectGrade("нз")}/>
			</Layout>
			
			<Layout>
				<ButtonStandartPrefab size="small" title="Отсуствует" variant="inverted" onClick={() => onSelectGrade("н")}/>
			</Layout>
		</VirtualKeyboardView>
	)
}
