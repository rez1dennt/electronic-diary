// ============================================
// ОБНОВЛЁННЫЙ КОНТРОЛЛЕР ГРУПП
// Интеграция с новой системой аутентификации
// ============================================

import { Request, Response } from 'express';
import { Database } from 'better-sqlite3';
import { generateAccountUid } from '../utils/auth';

interface Group {
	id: number;
	group_uid: string;
	group_name: string;
	teacher_id: number;
	created_at: string;
}

interface GroupStudent {
	id: number;
	group_id: number;
	student_uid: string;
	student_name: string;
	encrypted_grade_key: string;
	created_at: string;
}

export class GroupController {
	private db: Database;
	
	constructor(db: Database) {
		this.db = db;
	}
	
	// ============================================
	// 1. СОЗДАТЬ ГРУППУ
	// ============================================
	async createGroup(req: Request, res: Response) {
		try {
			// req.auth добавляется AuthMiddleware.authenticate
			if (!req.auth) {
				return res.status(401).json({
					success: false,
					error: 'Требуется аутентификация',
				});
			}
			
			const { group_name } = req.body;
			
			if (!group_name || group_name.trim().length === 0) {
				return res.status(400).json({
					success: false,
					error: 'Название группы обязательно',
				});
			}
			
			// Создаём группу
			const groupUid = generateAccountUid();
			const teacherId = req.auth.account.id;
			
			const insert = this.db.prepare(`
                INSERT INTO groups (group_uid, group_name, teacher_id)
                VALUES (?, ?, ?)
            `);
			
			const result = insert.run(groupUid, group_name.trim(), teacherId);
			
			const group = this.db
				.prepare('SELECT * FROM groups WHERE id = ?')
				.get(result.lastInsertRowid) as Group;
			
			return res.json({
				success: true,
				group: {
					group_uid: group.group_uid,
					group_name: group.group_name,
					created_at: group.created_at,
				},
				message: 'Группа создана',
			});
		} catch (error) {
			console.error('Error creating group:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка создания группы',
			});
		}
	}
	
	// ============================================
	// 2. ПОЛУЧИТЬ ВСЕ ГРУППЫ УЧИТЕЛЯ
	// ============================================
	async getGroups(req: Request, res: Response) {
		try {
			if (!req.auth) {
				return res.status(401).json({
					success: false,
					error: 'Требуется аутентификация',
				});
			}
			
			const teacherId = req.auth.account.id;
			
			const groups = this.db
				.prepare(`
                    SELECT
                        g.*,
                        COUNT(gs.id) as student_count
                    FROM groups g
                    LEFT JOIN group_students gs ON g.id = gs.group_id
                    WHERE g.teacher_id = ?
                    GROUP BY g.id
                    ORDER BY g.created_at DESC
                `)
				.all(teacherId) as Array<Group & { student_count: number }>;
			
			return res.json({
				success: true,
				groups: groups.map((g) => ({
					group_uid: g.group_uid,
					group_name: g.group_name,
					student_count: g.student_count,
					created_at: g.created_at,
				})),
			});
		} catch (error) {
			console.error('Error getting groups:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка получения групп',
			});
		}
	}
	
	// ============================================
	// 3. ПОЛУЧИТЬ ГРУППУ ПО UID
	// ============================================
	async getGroup(req: Request, res: Response) {
		try {
			if (!req.auth) {
				return res.status(401).json({
					success: false,
					error: 'Требуется аутентификация',
				});
			}
			
			const { group_uid } = req.params;
			
			const group = this.db
				.prepare('SELECT * FROM groups WHERE group_uid = ?')
				.get(group_uid) as Group | undefined;
			
			if (!group) {
				return res.status(404).json({
					success: false,
					error: 'Группа не найдена',
				});
			}
			
			// Проверяем права доступа
			if (group.teacher_id !== req.auth.account.id) {
				return res.status(403).json({
					success: false,
					error: 'Доступ запрещён',
				});
			}
			
			// Получаем студентов группы
			const students = this.db
				.prepare(`
                    SELECT
                        student_uid,
                        student_name,
                        encrypted_grade_key,
                        created_at
                    FROM group_students
                    WHERE group_id = ?
                    ORDER BY student_name ASC
                `)
				.all(group.id) as GroupStudent[];
			
			return res.json({
				success: true,
				group: {
					group_uid: group.group_uid,
					group_name: group.group_name,
					created_at: group.created_at,
					students: students.map((s) => ({
						student_uid: s.student_uid,
						student_name: s.student_name,
						encrypted_grade_key: s.encrypted_grade_key,
						created_at: s.created_at,
					})),
				},
			});
		} catch (error) {
			console.error('Error getting group:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка получения группы',
			});
		}
	}
	
	// ============================================
	// 4. ДОБАВИТЬ СТУДЕНТА В ГРУППУ
	// ============================================
	async addStudent(req: Request, res: Response) {
		try {
			if (!req.auth) {
				return res.status(401).json({
					success: false,
					error: 'Требуется аутентификация',
				});
			}
			
			const { group_uid } = req.params;
			const { student_name, encrypted_grade_key } = req.body;
			
			if (!student_name || !encrypted_grade_key) {
				return res.status(400).json({
					success: false,
					error: 'Имя студента и зашифрованный ключ обязательны',
				});
			}
			
			// Находим группу
			const group = this.db
				.prepare('SELECT * FROM groups WHERE group_uid = ?')
				.get(group_uid) as Group | undefined;
			
			if (!group) {
				return res.status(404).json({
					success: false,
					error: 'Группа не найдена',
				});
			}
			
			// Проверяем права доступа
			if (group.teacher_id !== req.auth.account.id) {
				return res.status(403).json({
					success: false,
					error: 'Доступ запрещён',
				});
			}
			
			// Создаём студента
			const studentUid = generateAccountUid();
			
			const insert = this.db.prepare(`
                INSERT INTO group_students (
                    group_id, student_uid, student_name, encrypted_grade_key
                ) VALUES (?, ?, ?, ?)
            `);
			
			const result = insert.run(
				group.id,
				studentUid,
				student_name.trim(),
				encrypted_grade_key
			);
			
			const student = this.db
				.prepare('SELECT * FROM group_students WHERE id = ?')
				.get(result.lastInsertRowid) as GroupStudent;
			
			return res.json({
				success: true,
				student: {
					student_uid: student.student_uid,
					student_name: student.student_name,
					encrypted_grade_key: student.encrypted_grade_key,
					created_at: student.created_at,
				},
				message: 'Студент добавлен',
			});
		} catch (error) {
			console.error('Error adding student:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка добавления студента',
			});
		}
	}
	
	// ============================================
	// 5. ОБНОВИТЬ ГРУППУ
	// ============================================
	async updateGroup(req: Request, res: Response) {
		try {
			if (!req.auth) {
				return res.status(401).json({
					success: false,
					error: 'Требуется аутентификация',
				});
			}
			
			const { group_uid } = req.params;
			const { group_name } = req.body;
			
			if (!group_name || group_name.trim().length === 0) {
				return res.status(400).json({
					success: false,
					error: 'Название группы обязательно',
				});
			}
			
			const group = this.db
				.prepare('SELECT * FROM groups WHERE group_uid = ?')
				.get(group_uid) as Group | undefined;
			
			if (!group) {
				return res.status(404).json({
					success: false,
					error: 'Группа не найдена',
				});
			}
			
			// Проверяем права доступа
			if (group.teacher_id !== req.auth.account.id) {
				return res.status(403).json({
					success: false,
					error: 'Доступ запрещён',
				});
			}
			
			// Обновляем
			this.db
				.prepare('UPDATE groups SET group_name = ? WHERE id = ?')
				.run(group_name.trim(), group.id);
			
			return res.json({
				success: true,
				message: 'Группа обновлена',
			});
		} catch (error) {
			console.error('Error updating group:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка обновления группы',
			});
		}
	}
	
	// ============================================
	// 6. УДАЛИТЬ ГРУППУ
	// ============================================
	async deleteGroup(req: Request, res: Response) {
		try {
			if (!req.auth) {
				return res.status(401).json({
					success: false,
					error: 'Требуется аутентификация',
				});
			}
			
			const { group_uid } = req.params;
			
			const group = this.db
				.prepare('SELECT * FROM groups WHERE group_uid = ?')
				.get(group_uid) as Group | undefined;
			
			if (!group) {
				return res.status(404).json({
					success: false,
					error: 'Группа не найдена',
				});
			}
			
			// Проверяем права доступа
			if (group.teacher_id !== req.auth.account.id) {
				return res.status(403).json({
					success: false,
					error: 'Доступ запрещён',
				});
			}
			
			// Удаляем (каскадно удалятся студенты и оценки)
			this.db.prepare('DELETE FROM groups WHERE id = ?').run(group.id);
			
			return res.json({
				success: true,
				message: 'Группа удалена',
			});
		} catch (error) {
			console.error('Error deleting group:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка удаления группы',
			});
		}
	}
	
	// ============================================
	// 7. УДАЛИТЬ СТУДЕНТА ИЗ ГРУППЫ
	// ============================================
	async deleteStudent(req: Request, res: Response) {
		try {
			if (!req.auth) {
				return res.status(401).json({
					success: false,
					error: 'Требуется аутентификация',
				});
			}
			
			const { group_uid, student_uid } = req.params;
			
			const group = this.db
				.prepare('SELECT * FROM groups WHERE group_uid = ?')
				.get(group_uid) as Group | undefined;
			
			if (!group) {
				return res.status(404).json({
					success: false,
					error: 'Группа не найдена',
				});
			}
			
			// Проверяем права доступа
			if (group.teacher_id !== req.auth.account.id) {
				return res.status(403).json({
					success: false,
					error: 'Доступ запрещён',
				});
			}
			
			// Удаляем студента
			const result = this.db
				.prepare('DELETE FROM group_students WHERE group_id = ? AND student_uid = ?')
				.run(group.id, student_uid);
			
			if (result.changes === 0) {
				return res.status(404).json({
					success: false,
					error: 'Студент не найден',
				});
			}
			
			return res.json({
				success: true,
				message: 'Студент удалён',
			});
		} catch (error) {
			console.error('Error deleting student:', error);
			return res.status(500).json({
				success: false,
				error: 'Ошибка удаления студента',
			});
		}
	}
}

// ============================================
// МАРШРУТЫ ДЛЯ ГРУПП
// ============================================

import express, { Router } from 'express';

export function createGroupRoutes(db: Database): Router {
	const router = express.Router();
	const controller = new GroupController(db);
	
	// Все маршруты защищены AuthMiddleware.authenticate
	
	router.post('/', (req, res) => controller.createGroup(req, res));
	router.get('/', (req, res) => controller.getGroups(req, res));
	router.get('/:group_uid', (req, res) => controller.getGroup(req, res));
	router.put('/:group_uid', (req, res) => controller.updateGroup(req, res));
	router.delete('/:group_uid', (req, res) => controller.deleteGroup(req, res));
	
	router.post('/:group_uid/students', (req, res) => controller.addStudent(req, res));
	router.delete('/:group_uid/students/:student_uid', (req, res) =>
		controller.deleteStudent(req, res)
	);
	
	return router;
}

/*
ИСПОЛЬЗОВАНИЕ В ГЛАВНОМ ФАЙЛЕ:

import { createGroupRoutes } from './controllers/GroupController';
import { AuthMiddleware } from './middleware/auth';

const authMiddleware = new AuthMiddleware(db);

app.use('/api/groups', authMiddleware.authenticate, createGroupRoutes(db));
*/