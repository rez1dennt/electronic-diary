import { DisciplineServiceInstance } from "../services";
import { Request, Response } from "express";

export class DisciplineController {
    constructor() { }

    // ===============================
    // GET ALL PUBLIC DISCIPLINES
    // ===============================
    async getAll(req: Request, res: Response) {
        try {
            const disciplines = await DisciplineServiceInstance.getAllPublic();

            return res.json({
                success: true,
                data: disciplines,
            });
        } catch (error) {
            console.error("Error in getAll:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }

    // ===============================
    // FIND PUBLIC BY ID
    // ===============================
    async findPublicById(req: Request, res: Response) {
        try {
            const { public_id } = req.body;

            if (!public_id) {
                return res.status(400).json({
                    success: false,
                    error: "public_id is required",
                });
            }

            const discipline =
                await DisciplineServiceInstance.findPublicById(public_id);

            if (!discipline) {
                return res.status(404).json({
                    success: false,
                    error: "Discipline not found",
                });
            }

            return res.json({
                success: true,
                data: discipline,
            });
        } catch (error) {
            console.error("Error in findPublicById:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }

    // ===============================
    // ADD DISCIPLINE TO GROUP (PUBLIC OR PRIVATE)
    // ===============================
    async addToGroup(req: Request, res: Response) {
        // ожидаем: disciplines = [{ public_id?, name?, description? }]
        try {
            if (!req.group) {
                return res.status(400).json({
                    success: false,
                    error: "group is required",
                });
            }

            const { disciplines } = req.body;

            if (!Array.isArray(disciplines) || disciplines.length === 0) {
                return res.status(400).json({
                    success: false,
                    error: "disciplines array is required",
                });
            }

            const results: any[] = [];

            // обрабатываем последовательно, чтобы избежать коллизий
            for (const item of disciplines) {
                const { public_id, name, description } = item;

                if (public_id) {
                    // --- Публичная дисциплина ---
                    const publicDiscipline =
                        await DisciplineServiceInstance.findPublicById(public_id);

                    if (!publicDiscipline) {
                        results.push({
                            public_id,
                            success: false,
                            error: "Public discipline not found",
                        });
                        continue;
                    }

                    const result =
                        await DisciplineServiceInstance.addToGroupPublicDiscipline(
                            req.group.id,
                            public_id,
                        );

                    results.push({
                        public_id,
                        success: true,
                        data: result,
                    });
                } else if (name && typeof name === "string") {
                    // --- Приватная дисциплина ---
                    const result =
                        await DisciplineServiceInstance.addToGroupPrivateDiscipline(
                            req.group.id,
                            name,
                            description || null,
                        );

                    results.push({
                        name,
                        success: true,
                        data: result,
                    });
                } else {
                    // некорректный объект
                    results.push({
                        success: false,
                        error: "Either public_id or valid name is required",
                        item,
                    });
                }
            }

            return res.status(201).json({
                success: true,
                results,
            });
        } catch (error) {
            console.error("Error in addToGroup:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }

    // ===============================
    // GET GROUP DISCIPLINES
    // ===============================
    async getDisciplines(req: Request, res: Response) {
        try {
            if (!req.group) {
                return res.status(400).json({
                    success: false,
                    error: "group is required",
                });
            }

            const disciplines = await DisciplineServiceInstance.getDisciplines(
                req.group.id,
            );

            return res.json({
                success: true,
                data: disciplines,
            });
        } catch (error) {
            console.error("Error in getDisciplines:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
}
