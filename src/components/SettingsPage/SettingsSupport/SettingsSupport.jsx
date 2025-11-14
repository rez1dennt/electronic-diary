
import {ContentView} from "../../ui/ContentView/ContentView.jsx";
import {ArrowRightIcon} from "../../ui/icons/icons.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {PanelView} from "../../ui/PanelView/PanelView.jsx";

import {Text} from "../../ui/text/text.jsx";


export const SettingsSupport = () => {
	
	return (
		<ContentView orientation="vertical">
			<Layout orientation="vertical">
				<Layout orientation="vertical" marginBottom="30px">
					<Text gap="10px" color="gray" variant="display">Поддержка</Text>
					<Text color="gray" variant="header">Мы готовы вам помочь в любое время</Text>
				</Layout>
			
			</Layout>
			<PanelView>
				
				
				<Layout orientation="vertical" style={{alignItems: 'center'}} space_between={true} marginBottom="20px">
					<Layout style={{alignItems: 'center'}} space_between={true} marginBottom="30px">
						<Text variant="display">Обучение</Text>
						<ArrowRightIcon/>
					</Layout>
					<Layout style={{alignItems: 'center'}} space_between={true}>
						<Text variant="display">Сообщить об ошибке</Text>
						<ArrowRightIcon/>
					</Layout>
				</Layout>
			</PanelView>
		
		
		</ContentView>
	)
}