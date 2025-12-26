// SaveFile.jsx
import { useState, useEffect } from "react";
import { Button } from "../../ui/button/button.jsx";
import { Layout } from "../../ui/layout/layout.jsx";
import { Text } from "../../ui/text/text.jsx";
import { GroupServiceInstance } from "../../../api/services/groupService.jsx";
import { DatabaseManager } from "../../Plugins/Storage/DatabaseManager.jsx";

export const SaveFile = ({ navigateTo, formData, onSave, applyModalBackground }) => {
	// Применяем фон при монтировании
	useEffect(() => {
		if (applyModalBackground) {
			applyModalBackground('#1b1b1b linear-gradient(180deg, rgba(0, 0, 0, 0.2) 0%, rgba(239, 139, 0, 0.2) 100%)');
		}

		// Очищаем при размонтировании
		return () => {
			if (applyModalBackground) {
				applyModalBackground('');
			}
		};
	}, [applyModalBackground]);

	const handleSubmit = async () => {
		if (!formData) return;

		const students = [];
		for (const student of formData.lastNames) {
			students.push(student.uid);
		}


		const res = await GroupServiceInstance.createGroup({
			owner_student_uid: formData.owner_uid,
			max_students: formData.groupSize,
			students: students,
			group_name: formData.group,
			group_type: 'study'
		});

		if (res.success) {
			onSave(); // сохраняем локально
			console.log(students)

			try {
				await DatabaseManager.set("data", "students", formData.lastNames);
				console.log("Студенты сохранены в IndexedDB");
				
				// Проверяем, что сохранилось
				const saved = await DatabaseManager.get("data", "students");
				console.log("Проверка сохранения:", saved);
				
				onSave(); // вызываем callback
				
			} catch (dbError) {
				console.error("Ошибка сохранения в IndexedDB:", dbError);
			}
			// await DatabaseManager.set("data", "students", students)
			// navigateTo('getStarted');
		}
	};


	return (
		<Layout orientation="vertical" gap="30px">
			<Layout orientation="vertical" gap="15px">
				{/* Заголовок */}
				<Text variant="display">Сохраните файл</Text>

				{/* Основной текст */}
				<Text variant="header" dimmed={true} marginBottom="83px">
					Вся персональные данные хранятся <br /> только у вас, не передавайте файл <br /> третьим лицам.
				</Text>

				<Layout orientation="vertical" gap="5px">
					<Text variant="title">
						Файл не удаляйте <br /> Данные не восстанавливаются
					</Text>
				</Layout>
			</Layout>

			<Button
				onClick={handleSubmit}
				variant="primary"
			>
				Сохранить
			</Button>
		</Layout>
	);
};