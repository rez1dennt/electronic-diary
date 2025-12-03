import {Modal} from "../../ui/ModalView/ModalView.jsx";
import {Layout} from "../../ui/layout/layout.jsx";
import {Button} from "../../ui/button/button.jsx";
import {CardBase} from "../../ui/card/card.jsx";
import {CardView} from "../../ui/cardView/cardView.jsx";
import {Text} from "../../ui/text/text.jsx";
import {CrossIcon, ArrowRightIcon} from "../../ui/icons/icons.jsx";


const ModalTimeTable = ({
	                        open = false,
	                        className = "",
	                        onClose,
	                        ...props
                        }) => {
	
	
	const handleCancel = () => {
		onClose?.();
	};
	
	
	return (
		<>
			
			<Modal
				open={open}
				className={`modalIntegration ${className}`}
				
				space_between={true}
				{...props}
			>
				
				<Layout orientation="vertical" marginBottom="30px" className="modalIntegration__header">
					<Layout space_between={true}>
						<Button
							onClick={handleCancel}
							borderRadiusVariant="capsule"
							variant="borderBlur"
							icon={<CrossIcon/>}
						>
							Закрыть
						</Button>
					
					</Layout>
				</Layout>
				
				<CardView  className="TimeTable__stretch" orientation="vertical" gap="30px">
					<CardBase title="Каждая неделя" orientation="vertical">
						<Layout>
							<Text variant="title">14 пар</Text>
						</Layout>
					</CardBase>
					
					<CardBase title="Понедельник" orientation="vertical">
						<Layout orientation="vertical">
							<Text variant="title">3 пары</Text>
							<Text variant="title" color="gray">ко 2-ой</Text>
						</Layout>
					</CardBase>
					
					<CardBase>
						<Layout orientation="vertical">
							<Layout marginBottom="35px" orientation="vertical">
								<Text marginBottom="10px" color="gray">1 корпус, 003 кабинет</Text>
								<Text>11:20 — 12:50</Text>
							</Layout>
							<Layout orientation="vertical">
								<Text marginBottom="10px" variant="title">История</Text>
								<Text color="gray">Балатанова Д.В</Text>
							</Layout>
						</Layout>
					</CardBase>
					<CardBase
						orientation="vertical"
						as="div"
					>
						<Text variant="title" color="gray">1 корпус, 301 кабинет</Text>
						<Text marginBottom="15px" variant="header">11:30 — 12:50</Text>
						<Layout marginTop="35px" orientation="vertical" gap="5px">
							<Text color="gray" variant="title">Элементы высшей математики</Text>
							<Text gap="15px"> <ArrowRightIcon/> История</Text>
							<Text variant="title" color="gray"> Аронова И.Н</Text>
						</Layout>
					</CardBase>
					
					<CardBase orientation="vertical" title="Вторник">
						
						<Layout orientation="vertical">
							<Text variant="title">3 пары</Text>
							<Text variant="title" color="gray">ко 2-ой</Text>
						</Layout>
					
					</CardBase>
					<CardBase orientation="vertical" title="Среда">
						<Layout orientation="vertical">
							<Text color="gray" variant="title">Нет пар</Text>
						
						</Layout>
					
					</CardBase>
					<CardBase orientation="vertical" title="Четверг">
						<Layout orientation="vertical">
							<Text variant="title">3 пары</Text>
							<Text variant="title" color="gray">ко 3-ей</Text>
						</Layout>
					
					</CardBase>
					<CardBase orientation="vertical" title="Пятница">
						<Layout orientation="vertical">
							<Text variant="title">5 пар</Text>
							<Text variant="title" color="gray">к 1-ой</Text>
						</Layout>
					</CardBase>
				</CardView>
			</Modal>
		</>
	);
};

export default ModalTimeTable;