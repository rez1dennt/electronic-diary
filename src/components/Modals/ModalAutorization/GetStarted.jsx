import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { Text } from "../../ui/text/text";



const GetStarted = () => {
	return (
	
			<Layout orientation="vertical" gap="30px">
				<Layout orientation="vertical" gap="5px">
					<Text variant="header" dimmed={true}>
						Все готово
					</Text>
				</Layout>
				<Button>
					Начать работу
				</Button>
			</Layout>
		
	)
}

export default GetStarted;