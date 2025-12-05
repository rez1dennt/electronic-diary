import { useState, useEffect, useRef } from "react";
import { CardStandart } from "../../ui/card/card.jsx";
import { CardView } from "../../ui/cardView/cardView.jsx";
import DropdownMenu from "../../ui/DropdownMenu/DropdownMenu.jsx";
import { ChevronDownIcon, CrossIcon } from "../../ui/icons/icons.jsx";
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
	
	const [dropdownVisible, setDropdownVisible] = useState(false);
	const dropdownRef = useRef(null);
	
	const groupItems = [
		{ label: "1 п/г", value: 0 },
		{ label: "2 п/г", value: 1 },
	];
	
	useEffect(() => {
		if (student && open) {
			setLocalSubgroup(student.subgroup ?? 0);
			setLocalIsAdmin(student.isAdmin ?? false);
			setLocalStatus(student.status ?? "");
			setChanged(false); // кнопка неактивна пока нет изменений
		}
	}, [student, open]);
	
	// Закрытие dropdown по клику вне
	useEffect(() => {
		const handleClickOutside = (e) => {
			if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
				setDropdownVisible(false);
			}
		};
		if (dropdownVisible) document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, [dropdownVisible]);
	
	const handleSave = () => {
		if (!student) return;
		console.log("Save clicked", student.id, localSubgroup, localIsAdmin, localStatus);
		if (typeof onSave === "function") {
			onSave(student.id, {
				subgroup: localSubgroup,
				isAdmin: localIsAdmin,
				status: localStatus,
			});
			onClose();
		}
	};
	
	if (!student) return null;
	
	return (
		<Modal open={open} onClose={onClose} className="studentSettingsModal">
			<Layout direction="column" align="flex-start" marginBottom="10px">
				<CrossIcon color="inherit" onClick={onClose} marginBottom="40px" />
				<Text variant="h2">{student.name}</Text>
			</Layout>
			
			<CardView>
				<CardStandart title="Активен" colorScheme="green" disabled />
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
					onClick={() => {
						const nextStatus =
							localStatus === "Болеет"
								? "По документу"
								: localStatus === "По документу"
									? ""
									: "Болеет";
						setLocalStatus(nextStatus);
						setChanged(true);
					}}
					additionalText={localStatus ? <Text variant="caption" dimmed>Выбран</Text> : null}
				/>
			</CardView>
			
			<Layout orientation="horizontal" gap="15px" marginTop="20px">
				<Layout orientation="vertical" gap="6px">
					<CardStandart title="Подгруппа" additionalText={<Text>{groupItems.find(g => g.value === localSubgroup)?.label || "Не выбрано"}</Text>}>
						<Layout orientation="horizontal" gap="6px" align="center">
							<Button variant="none" onClick={() => setDropdownVisible(!dropdownVisible)}>
								<ChevronDownIcon />
							</Button>
							{dropdownVisible && (
								<div ref={dropdownRef} style={{ position: "absolute", zIndex: 1000 }}>
									<DropdownMenu
										items={groupItems}
										value={localSubgroup}
										onChange={(value) => { setLocalSubgroup(value); setChanged(true); setDropdownVisible(false); }}
									/>
								</div>
							)}
						</Layout>
					</CardStandart>
				</Layout>
				
				<Layout orientation="vertical" gap="6px">
					<CardStandart
						title={localIsAdmin ? "Администратор" : "Студент"}
						additionalText={
							<Text style={{ cursor: 'pointer' }} onClick={() => { setLocalIsAdmin(!localIsAdmin); setChanged(true); }} variant="body">
								{localIsAdmin ? "Студент" : "Администратор"}
							</Text>
						}
					/>
				</Layout>
			</Layout>
			
			<Button variant="border"  marginTop = "15px" onClick={handleSave} disabled={!changed}>Сохранить изменения</Button>
		</Modal>
	);
};

export default StudentSettingsModal;
