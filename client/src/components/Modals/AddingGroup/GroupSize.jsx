import { useState, useMemo } from "react";
import { Button } from "../../ui/button/button.jsx";
import { Input } from "../../ui/Input/Input.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Text } from "../../ui/text/text.jsx";
import { CheckerRequirements, Requirement } from "../../ui/CheckerReuirements/CheckerRequirements.jsx";
import { GroupServiceInstance } from "../../../api/services/groupService.jsx";

export const GroupSize = ({ navigateTo, password, groupSize, onGroupSizeChange }) => {
	const [hasStartedTyping, setHasStartedTyping] = useState(false);

	const handleChange = (e) => {
		const value = e.target.value.replace(/\D/g, "");
		onGroupSizeChange(parseInt(value));

		if (!hasStartedTyping && value.length > 0) {
			setHasStartedTyping(true);
		}
	};

	const size = Number(groupSize);

	// Требования
	const requirements = {
		isNumber: groupSize !== "" && !isNaN(size),
		min: size >= 1,
		max: size <= 100,
	};

	const isValid = useMemo(() => {
		return Object.values(requirements).every(Boolean);
	}, [groupSize]);

	const shouldShowHint = groupSize === "" || isValid;

	const handleSubmit = async () => {
		if (isValid) {
			const res = await GroupServiceInstance.createGroup({
				password,
				groupSize,
			});

			if (res.success) {
				const students = await GroupServiceInstance.getStudentsUid(res.group.uid);
				if (students.success) {
					navigateTo("CreateSubgroups");
				}	
			}
		}
	};

	return (
		<Layout orientation="vertical" gap="30px">
			<Layout orientation="vertical" gap="15px">
				<Layout orientation="vertical" gap="10px">
					<Input
						variant="display"
						placeholder="Сколько студентов в группе?"
						value={groupSize || ""}
						onChange={handleChange}
						type="text"
						inputMode="numeric"
						autoFocus
					/>

					<Layout orientation="vertical" gap="5px">
						{shouldShowHint ? (
							<Text variant="title" dimmed style={{ textAlign: "center" }}>
								Только число
							</Text>
						) : (
							<CheckerRequirements>
								<Requirement onCheck={() => requirements.isNumber}>
									Введите число
								</Requirement>

								<Requirement onCheck={() => requirements.min}>
									Минимум 1 студент
								</Requirement>

								<Requirement onCheck={() => requirements.max}>
									Максимум 100 студентов
								</Requirement>
							</CheckerRequirements>
						)}
					</Layout>
				</Layout>
			</Layout>

			<Button
				onClick={handleSubmit}
				disabled={!isValid}
				variant={isValid ? "primary" : "disabled"}
			>
				Продолжить
			</Button>
		</Layout>
	);
};
