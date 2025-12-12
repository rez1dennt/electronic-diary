import {Button} from "../../ui/button/button.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {VirtualKeyboardView} from "../../ui/VirtualKeyboardView/VirtualKeyboardView.jsx";

export const GradesKeyboard = ({ onSelectGrade }) => {
	return (
		<VirtualKeyboardView>
			<Layout>
				<Button variant="keyboard" onClick={() => onSelectGrade("5")}>5</Button>
				<Button variant="keyboard" onClick={() => onSelectGrade("4")}>4</Button>
				<Button variant="keyboard" onClick={() => onSelectGrade("3")}>3</Button>
				<Button variant="keyboard" onClick={() => onSelectGrade("2")}>2</Button>
			</Layout>
			
			<Layout>
				<Button variant="keyboard" onClick={() => onSelectGrade("Зачет")}>Зачет</Button>
				<Button variant="keyboard" onClick={() => onSelectGrade("Незачет")}>Незачет</Button>
			</Layout>
			
			<Layout>
				<Button variant="keyboard" onClick={() => onSelectGrade("По документу")}>По документу</Button>
				<Button variant="keyboard" onClick={() => onSelectGrade("Не был")}>Не был</Button>
			</Layout>
		</VirtualKeyboardView>
	)
}
