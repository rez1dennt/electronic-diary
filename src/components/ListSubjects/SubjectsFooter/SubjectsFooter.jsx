import "./SubjectsFooter.scss"
import {Button} from "../../ui/button/button.jsx"
import {InfoIcon, SelectIcon} from "../../ui/icons/icons.jsx"
import {Layout} from "../../ui/layout/layout.jsx"

const SubjectsFooter = ({
	                        selectedCount = 0,
	                        totalCount = 0,
	                        onSelectAll
                        }) => {
	const getButtonText = () => {
		if (selectedCount === 0) {
			return "Выбрать"
		} else if (selectedCount === totalCount) {
			return "Снять все"
		} else {
			return `Выбрано: ${selectedCount}`
		}
	}
	
	return (
		<div className="SubjectsFooter">
			<div className="container">
				<div className="SubjectsFooter__content">
					<Layout gap="10px">
						<Button variant="transparent" className="SubjectsFooter__left__title">
							Помощник
						</Button>
						<Button variant="transparent" className="SubjectsFooter__left__sub__title">
							Занятие
						</Button>
					</Layout>
					
					<Button
						variant="primary"
						icon={<SelectIcon/>}
						className="SubjectsFooter__right__title"
						onClick={onSelectAll}
					>
						{getButtonText()}
					</Button>
				</div>
			</div>
		</div>
	)
}

export default SubjectsFooter