import "./HomeFooter.scss"
import { ContentView } from "../../ui/ContentView/ContentView"
import { Layout } from "../../ui/layout/layout"
import { Button } from "../../ui/button/button"
import { Text } from "../../ui/text/text"


const HomeFooter = ({
	open,
}) => {
	return (
		<ContentView marginTop="100px">
			<Layout orientation="vertical" gap="20px" className="homefooter__layout">
				<Button variant="border" onClick={open}>Я отсутствую</Button>
				<Text variant="title" dimmed="true">Если у вас есть официальный документ подтверждающий ваше отсутствие </Text>
			</Layout>
		</ContentView >
	
	)
}


export  default  HomeFooter