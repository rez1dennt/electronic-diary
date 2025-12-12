import {CardStandart} from "../../ui/card/card.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";
import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout";
import { Button } from "../../ui/button/button";
import { Text } from "../../ui/text/text";

const ModalAlternativeSignIn = () => {
	return (
		
		
		<Layout orientation="vertical" gap="60px">
			
			<CardView align = "center" orientation="vertical"  gap="10px">
				<CardStandart direction = "column" cursor = "pointer"
				title="Telegram"
				/>
				<CardStandart
					direction = "column"
					cursor = "pointer"
					title="Max"
				/>
				<CardStandart
					direction = "column"
					cursor = "pointer"
					title="VK ID"
				/>
			</CardView>
			
			<Button marginBottom = "30px"  variant="glass">
			Войти по моему ВУЗу
			</Button>
			
		</Layout>
	);
};

export default ModalAlternativeSignIn;
