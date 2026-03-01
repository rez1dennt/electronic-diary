import { getPublicDisciplines, getGroupDisciplines, addDisciplines } from "../responces/discipline";
import { DatabaseManager } from "../../components/Plugins/Storage/DatabaseManager";

class DisciplineService {
    constructor() { }

    /**
     * Загружает публичные дисциплины с сервера и сохраняет в IndexedDB
     */
    async loadPublicDisciplines() {
        try {
            const res = await getPublicDisciplines();
            if (res?.success && Array.isArray(res.data)) {
                await DatabaseManager.set("data", "public_disciplines", res.data);
                return res.data;
            }
            return [];
        } catch (err) {
            console.error("Error loading public disciplines:", err);
            return [];
        }
    }

    /**
     * Быстро ищет дисциплину в публичных по имени
     */
    async findInPublic(name) {
        try {
            const disciplines = await DatabaseManager.get("data", "public_disciplines") || [];
            return disciplines.find(d => (d.name || "").toLowerCase() === (name || "").toLowerCase()) || null;
        } catch (err) {
            console.error("Error finding public discipline:", err);
            return null;
        }
    }

    /**
     * Быстро ищет дисциплину в массиве групповых дисциплин
     */
    findInGroup(name, disciplines = []) {
        return disciplines.find(d => (d.name || "").toLowerCase() === (name || "").toLowerCase()) || null;
    }

    /**
     * Получить все дисциплины группы
     */
    async getGroupDisciplines(group_uid) {
        try {
            const res = await getGroupDisciplines(group_uid);
            if (res?.success && Array.isArray(res.data)) {
                // сохраняем в indexedDB для локального кеша
                await DatabaseManager.set("data", `group_${group_uid}_disciplines`, res.data);
                return res.data;
            }
            return [];
        } catch (err) {
            console.error("Error getting group disciplines:", err);
            return [];
        }
    }

    /**
     * Добавляет дисциплины в группу
     * disciplines = [{ public_id?, name?, description? }]
     */
    async addDisciplines(group_uid, disciplines) {
        try {
            if (!Array.isArray(disciplines) || disciplines.length === 0) return [];

            const res = await addDisciplines(group_uid, disciplines);

            if (res?.success && Array.isArray(res.results)) {
                // обновляем локальный кеш
                const current = (await this.getGroupDisciplines(group_uid)) || [];
                const newDisciplines = res.results
                    .filter(r => r.success && r.data)
                    .map(r => r.data);
                await DatabaseManager.set("data", `group_${group_uid}_disciplines`, [...current, ...newDisciplines]);
                return res.results;
            }

            return [];
        } catch (err) {
            console.error("Error adding disciplines:", err);
            return [];
        }
    }
}

export const DisciplineServiceInstance = new DisciplineService();