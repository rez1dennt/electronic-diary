import { newGrades, getGrades } from "../responces/grades";

class GradesService {
    constructor() { }

    /**
     * Конвертирует дату в строку UTC в формате ISO без локального смещения
     */
    toUTC(date) {
        if (!date) return null;

        // Если date это строка, создаем объект Date
        const d = typeof date === "string" ? new Date(date) : date;

        // Приводим к ISO и оставляем только YYYY-MM-DDTHH:MM:SSZ
        return d.toISOString().split('T')[0]; // ISO в UTC автоматически
    }

    /**
     * Добавляет оценки в группу
     * grades = [{ student_uid, grade_type, grade_value }]
     */
    async newGrades(group_uid, discipline_uid, date, grades) {
        try {
            if (!group_uid || !discipline_uid || !date) return null;
            if (!Array.isArray(grades) || grades.length === 0) return null;

            // Преобразуем дату в UTC
            const utcDate = this.toUTC(date);

            const res = await newGrades(group_uid, discipline_uid, utcDate, grades);

            if (res?.success) {
                return res;
            }

            return null;
        } catch (err) {
            console.error("Error adding new grades:", err);
            return null;
        }
    }

    async getGrades(group_uid, mode, date, start_date, end_date, discipline, page, per_page) {
        try {
            const utcDate = this.toUTC(date);
            const utcStart = this.toUTC(start_date);
            const utcEnd = this.toUTC(end_date);

            const res = await getGrades(
                group_uid,
                mode,
                utcDate,
                utcStart,
                utcEnd,
                discipline,
                page,
                per_page
            );

            return res;
        } catch (err) {
            console.error("Error fetching grades:", err);
            return null;
        }
    }
}

export const GradesServiceInstance = new GradesService();