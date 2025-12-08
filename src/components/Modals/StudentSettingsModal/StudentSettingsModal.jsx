import { useState, useEffect} from "react";
import { CardBase, CardStandart } from "../../ui/card/card.jsx";
import { CardView } from "../../ui/cardView/cardView.jsx";
import DropdownMenu from "../../ui/DropdownMenu/DropdownMenu.jsx";
import { CrossIcon } from "../../ui/icons/icons.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Button } from "../../ui/button/button.jsx";
import { Modal } from "../../ui/ModalView/ModalView.jsx";
import { Text } from "../../ui/text/text.jsx";
import "./StudentSettingsModal.scss";

const StudentSettingsModal = ({ open, onClose, student, onSave }) => {
	const [localSubgroup, setLocalSubgroup] = useState(student?.subgroup ?? 0);
	const [localIsAdmin, setLocalIsAdmin] = useState(student?.isAdmin ?? false);
	const [localStatus, setLocalStatus] = useState(student?.status ?? "");
	const [changed, setChanged] = useState(false);
	
	const groupItems = [
		{ label: "1 п/г", value: "0" },
		{ label: "2 п/г", value: "1" },
	];
	
	// Сбрасываем состояние при открытии модалки
	useEffect(() => {
		if (student && open) {
			setLocalSubgroup(student.subgroup ?? 0);
			setLocalIsAdmin(student.isAdmin ?? false);
			setLocalStatus(student.status ?? "");
			setChanged(false);
		}
	}, [student, open]);
	
	// Отслеживаем изменения и включаем кнопку "Сохранить"
	useEffect(() => {
		if (!student) return;
		setChanged(
			localSubgroup !== student.subgroup ||
			localIsAdmin !== student.isAdmin ||
			localStatus !== student.status
		);
	}, [localSubgroup, localIsAdmin, localStatus, student]);
	
	const handleSave = () => {
		if (!student || typeof onSave !== "function") return;
		
		onSave(student.id, {
			subgroup: localSubgroup,
			isAdmin: localIsAdmin,
			status: localStatus,
		});
		
		onClose();
	};
	
	return (
		<Modal open={open} onClose={onClose} className="studentSettingsModal">
			<Layout  direction="column" align="flex-start" marginBottom="10px" gap="15px">
				<Button
					onClick={onClose}
					borderRadiusVariant="capsule"
					variant="borderBlur"
					isFloating={true}
					isNavigation={true}
					icon={<CrossIcon />}
				>
					Отмена
				</Button>
				<Text variant="h2">{student.name}</Text>
			</Layout>
			
			<CardView orientation="horizontal" className="studentSettingsCards">
				<CardStandart title="Активен" colorScheme="green" />
				<CardStandart
					title={localStatus || "Не выбрано"}
					colorScheme={
						localStatus === "Болеет"
							? "blue"
							: localStatus === "По документу"
								? "purple"
								: localIsAdmin
									? "purple"
									: "default"
					}
				
					additionalText={
						localStatus ? (
							<Text variant="caption" dimmed>Выбран</Text>
						) : (
							<Text variant="caption" dimmed>Статус не выбран</Text>
						)
					}
				/>
				
				<CardBase title="Подгруппа">
					<Layout  gap="6px" align="center">
						<DropdownMenu
							items={groupItems}
							initialValue={`${localSubgroup}`} // <-- показывает текущую подгруппу
							textVariant="body"
							onValueChange={(value) => {
								setLocalSubgroup(Number(value)); // обновляем state
							}}
						/>
					</Layout>
				</CardBase>
				
				<CardStandart
					title={localIsAdmin ? "Админ" : "Студент"}
					additionalText={
						<Text
							style={{ cursor: "pointer" }}
							onClick={() => setLocalIsAdmin(prev => !prev)}
							variant="body"
						>
							{localIsAdmin ? "Студент" : "Админ"}
						</Text>
					}
				/>
			</CardView>
			
			{/*<Layout     marginTop="20px">*/}
			{/*	<Layout orientation="vertical" gap="6px">*/}
			{/*		<CardBase title="Подгруппа">*/}
			{/*			<Layout  gap="6px" align="center">*/}
			{/*				<DropdownMenu*/}
			{/*					items={groupItems}*/}
			{/*					initialValue={`${localSubgroup}`} // <-- показывает текущую подгруппу*/}
			{/*					textVariant="body"*/}
			{/*					onValueChange={(value) => {*/}
			{/*						setLocalSubgroup(Number(value)); // обновляем state*/}
			{/*					}}*/}
			{/*				/>*/}
			{/*			</Layout>*/}
			{/*		</CardBase>*/}
			{/*	</Layout>*/}
			{/*	*/}
			{/*	<Layout orientation="vertical"  gap="6px">*/}
			{/*		<CardStandart*/}
			{/*			title={localIsAdmin ? "Администратор" : "Студент"}*/}
			{/*			additionalText={*/}
			{/*				<Text*/}
			{/*					style={{ cursor: "pointer" }}*/}
			{/*					onClick={() => setLocalIsAdmin(prev => !prev)}*/}
			{/*					variant="body"*/}
			{/*				>*/}
			{/*					{localIsAdmin ? "Студент" : "Администратор"}*/}
			{/*				</Text>*/}
			{/*			}*/}
			{/*		/>*/}
			{/*	</Layout>*/}
			{/*</Layout>*/}
			
			<Button
				variant="border"
				marginTop="15px"
				onClick={handleSave}
				disabled={!changed} // кнопка активируется только при изменениях
			>
				Сохранить изменения
			</Button>
		</Modal>
	);
};

export default StudentSettingsModal;
