import "./HomeFooter.scss"
import { Layout } from "../../ui/layout/layout"
import { Button } from "../../ui/button/button"
import { Text } from "../../ui/text/text"

const HomeFooter = ({ onOpenAbsence }) => { // Принимаем пропс
	return (
		<Layout marginTop="100px" className="no-content-view">
			<Layout orientation="vertical" gap="20px" className="homefooter__layout">
			
				<Button variant="border" onClick={onOpenAbsence}>Я отсутствую</Button>
				<Text variant="subtitle" dimmed="true">Если у вас есть официальный документ подтверждающий ваше отсутствие </Text>
			</Layout>
		</Layout>
	)
}

export default HomeFooter