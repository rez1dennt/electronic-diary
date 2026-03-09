import { Request, Response } from "express";
import {
    GradesServiceInstance,
    GroupServiceInstance,
    DisciplineServiceInstance,
} from "../services";
import { Grade } from "../types";

export class GradesController {
    constructor() { }

    // 🔹 Вспомогательная функция: конвертирует дату в строку UTC YYYY-MM-DD
    private toUTCDateString(dateStr: string): string {
        const d = new Date(dateStr + "T00:00:00Z");
        const year = d.getUTCFullYear();
        const month = String(d.getUTCMonth() + 1).padStart(2, "0");
        const day = String(d.getUTCDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    }

    // 🔹 Добавление оценок
    async newGrades(req: Request, res: Response) {
        try {
            const { discipline_uid, date, grades } = req.body;

            if (!req.user || !req.group) {
                return res.status(400).json({
                    success: false,
                    message: "User and group are required",
                });
            }

            if (!discipline_uid || !date || !Array.isArray(grades)) {
                return res.status(400).json({
                    success: false,
                    message: "discipline_uid, date and grades are required",
                });
            }

            if (typeof date !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "date must be string",
                });
            }

            const discipline = await DisciplineServiceInstance.getByUID(
                req.group.id,
                discipline_uid,
            );

            if (!discipline) {
                return res.status(404).json({
                    success: false,
                    message: "Discipline not found",
                });
            }

            const creatorStudent = await GroupServiceInstance.getStudentByAccountID(
                req.user.id,
            );

            if (!creatorStudent) {
                return res.status(403).json({
                    success: false,
                    message: "You are not a member of this group",
                });
            }

            const created_by = creatorStudent.id;
            const utcDate = this.toUTCDateString(date); // 🔹 Конвертация даты в UTC

            // Проверка валидности всех оценок
            for (const g of grades) {
                if (
                    !g.student_uid ||
                    typeof g.grade_type !== "number" ||
                    typeof g.grade_value !== "number"
                ) {
                    return res.status(400).json({
                        success: false,
                        message:
                            "grades must contain { student_uid, grade_type, grade_value }",
                    });
                }
            }

            // Добавление оценок
            for (const g of grades) {
                const student = await GroupServiceInstance.getStudentByUID(
                    g.student_uid,
                );

                if (!student) {
                    return res.status(404).json({
                        success: false,
                        message: `Student not found: ${g.student_uid}`,
                    });
                }

                const ok = await GradesServiceInstance.addGrade(
                    req.group.id,
                    created_by,
                    student.id,
                    discipline.id,
                    utcDate, // 🔹 передаем UTC дату
                    g.grade_type,
                    g.grade_value,
                );

                if (!ok) {
                    return res.status(500).json({
                        success: false,
                        message: "Failed to add grade",
                    });
                }
            }

            return res.json({
                success: true,
                message: "Grades added successfully",
            });
        } catch (error) {
            console.error("Error new grades:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }

    // 🔹 Получение оценок с фильтрами
    async getGrades(req: Request, res: Response) {
        try {
            const {
                mode,
                date,
                start_date,
                end_date,
                discipline,
                page = 0,
                per_page = 20,
            } = req.body;

            const offset = page * per_page;

            if (!req.user || !req.group) {
                return res.status(400).json({
                    success: false,
                    message: "User and group are required",
                });
            }

            // Формируем даты в UTC
            let start_date_final = start_date
                ? this.toUTCDateString(start_date)
                : undefined;
            let end_date_final = end_date
                ? this.toUTCDateString(end_date)
                : undefined;
            const date_final = date ? this.toUTCDateString(date) : undefined;

            // Если даты не переданы — берём последние 14 дней
            if (!date && !start_date && !end_date) {
                const today = new Date();
                end_date_final = this.toUTCDateString(
                    today.toISOString().split("T")[0],
                );
                const past = new Date(today);
                past.setDate(past.getDate() - 13);
                start_date_final = this.toUTCDateString(
                    past.toISOString().split("T")[0],
                );
            }

            let grades: Grade[] = [];
            let disciplineId: number | undefined;

            if (discipline !== null && discipline !== undefined) {
                if (typeof discipline === "string") {
                    const disciplineEntity = await DisciplineServiceInstance.getByUID(
                        req.group.id,
                        discipline,
                    );

                    if (!disciplineEntity) {
                        return res.status(404).json({
                            success: false,
                            message: "Discipline not found",
                        });
                    }

                    disciplineId = disciplineEntity.id;
                } else {
                    disciplineId = Number(discipline);
                }
            }

            if (mode === "student") {
                const student = await GroupServiceInstance.getStudentByAccountID(
                    req.user.id,
                );

                if (!student) {
                    return res.status(400).json({
                        success: false,
                        message: "Student not found",
                    });
                }

                grades = await GradesServiceInstance.getGrades({
                    student_id: student.id,
                    discipline_id: disciplineId,
                    date: date_final,
                    start_date: start_date_final,
                    end_date: end_date_final,
                    limit: per_page,
                    offset: offset,
                });
            } else if (mode === "moderator") {
                grades = await GradesServiceInstance.getGrades({
                    group_id: req.group.id,
                    discipline_id: disciplineId,
                    date: date_final,
                    start_date: start_date_final,
                    end_date: end_date_final,
                    limit: per_page,
                    offset: offset,
                });
            } else {
                return res.status(400).json({ success: false, error: "Unknown mode" });
            }

            // 🔹 Приводим к клиентскому виду
            const result = [];

            for (const g of grades) {
                const student = await GroupServiceInstance.getStudentByID(g.student_id);
                const disciplineEntity = await DisciplineServiceInstance.getByID(
                    g.discipline_id,
                );

                if (!student || !disciplineEntity) continue;

                result.push({
                    student_uid: student.student_uid,
                    group_uid: req.group.group_uid,
                    discipline_uid: disciplineEntity.discipline_uid,
                    grade_value: g.grade_value,
                    grade_type: g.grade_type,
                    date: g.date, // уже строка YYYY-MM-DD
                });
            }

            return res.json({
                success: true,
                data: result,
                page,
                per_page,
                count: result.length,
            });
        } catch (error) {
            console.error("Error get grades:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
}
