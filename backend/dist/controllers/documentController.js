"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentController = void 0;
const services_1 = require("../services");
class DocumentController {
    constructor() { }
    async getCurrentStudent(req, res) {
        const user = req.user;
        if (!user) {
            res.status(404).json({
                success: false,
                message: "Account not found",
            });
            return null;
        }
        const student = await services_1.GroupServiceInstance.getStudentByAccountID(user.id);
        if (!student) {
            res.status(404).json({
                success: false,
                message: "Student not found",
            });
            return null;
        }
        return student;
    }
    async serializeCollection(documents, requests) {
        const result = [];
        for (const doc of documents) {
            const serializedDocument = await this.serializeDocument(doc);
            if (!serializedDocument) {
                return null;
            }
            result.push(serializedDocument);
        }
        for (const reqItem of requests) {
            const serializedRequest = await this.serializeRequest(reqItem);
            if (!serializedRequest) {
                return null;
            }
            result.push(serializedRequest);
        }
        return result;
    }
    responseRemovedItem(uid, type) {
        return { uid, type };
    }
    async serializeDocument(doc) {
        const student = await services_1.GroupServiceInstance.getStudentByID(doc.student_id);
        if (!student) {
            return null;
        }
        return {
            type: "DOCUMENT",
            uid: doc.document_uid,
            student_uid: student.student_uid,
            state: doc.document_type,
            description: doc.description,
            start_date: doc.start_date,
            end_date: doc.end_date,
            status: doc.status,
        };
    }
    async serializeRequest(reqItem) {
        let state = null;
        let description = null;
        let start_date = null;
        let end_date = null;
        let student_uid = null;
        let document_uid = null;
        if (reqItem.request_type === "CREATE_DOCUMENT") {
            const payload = reqItem.payload
                ? JSON.parse(reqItem.payload)
                : null;
            const student = await services_1.GroupServiceInstance.getStudentByID(reqItem.created_by);
            if (!student) {
                return null;
            }
            state = payload?.document_type || null;
            description = payload?.description || null;
            start_date = payload?.start_date || null;
            end_date = payload?.end_date || null;
            student_uid = student.student_uid;
        }
        else if (reqItem.document_id) {
            const doc = await services_1.DocumentServiceInstance.getDocumentByID(reqItem.document_id);
            if (!doc) {
                return null;
            }
            const student = await services_1.GroupServiceInstance.getStudentByID(doc.student_id);
            if (!student) {
                return null;
            }
            state = doc.document_type;
            description = doc.description;
            start_date = doc.start_date;
            end_date = doc.end_date;
            student_uid = student.student_uid;
            document_uid = doc.document_uid;
            if (reqItem.request_type === "CHANGE_DATE_DOCUMENT" && reqItem.payload) {
                const payload = JSON.parse(reqItem.payload);
                start_date = payload.start_date;
                end_date = payload.end_date;
            }
        }
        return {
            type: "REQUEST",
            uid: reqItem.request_uid,
            document_uid,
            request_type: reqItem.request_type,
            state,
            description,
            start_date,
            end_date,
            student_uid,
        };
    }
    // =========================
    // CREATE
    // =========================
    async create(req, res) {
        try {
            const student_creator = await this.getCurrentStudent(req, res);
            if (!student_creator) {
                return;
            }
            const { student_uid, document_type, description, start_date, end_date, } = req.body;
            // =========================
            // MODERATOR
            // =========================
            if (student_creator.is_moderator) {
                let student_id = student_creator.id;
                if (student_uid) {
                    const student = await services_1.GroupServiceInstance.getStudentByUID(student_uid);
                    if (!student) {
                        return res.status(404).json({
                            success: false,
                            message: "Student not found",
                        });
                    }
                    student_id = student.id;
                }
                const document_id = await services_1.DocumentServiceInstance.newDocument(student_id, document_type, description, "approved", start_date, end_date, student_creator.id, student_creator.id);
                const document = await services_1.DocumentServiceInstance.getDocumentByID(document_id);
                if (!document) {
                    return res.status(404).json({
                        success: false,
                        message: "Document not found",
                    });
                }
                const serializedDocument = await this.serializeDocument(document);
                if (!serializedDocument) {
                    return res.status(400).json({
                        success: false,
                        message: "Document Not Found",
                    });
                }
                return res.json({
                    success: true,
                    document: serializedDocument,
                });
            }
            // =========================
            // STUDENT
            // =========================
            const request_id = await services_1.DocumentServiceInstance.newRequest(null, JSON.stringify({
                document_type,
                description,
                start_date,
                end_date,
            }), "CREATE_DOCUMENT", student_creator.id);
            const request = await services_1.DocumentServiceInstance.getRequestByID(request_id);
            if (!request) {
                return res.status(404).json({
                    success: false,
                    message: "Request not found",
                });
            }
            const serializedRequest = await this.serializeRequest(request);
            if (!serializedRequest) {
                return res.status(400).json({
                    success: false,
                    message: "Document Not Found",
                });
            }
            return res.json({
                success: true,
                document: serializedRequest,
            });
        }
        catch (error) {
            console.error("Error in create:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
    // =========================
    // DELETE
    // =========================
    async delete(req, res) {
        try {
            const student_creator = await this.getCurrentStudent(req, res);
            if (!student_creator) {
                return;
            }
            const { request_uid, document_uid } = req.body;
            // =========================
            // STUDENT
            // =========================
            if (!student_creator.is_moderator) {
                if (request_uid) {
                    const request = await services_1.DocumentServiceInstance.getRequestByUID(request_uid);
                    if (!request || request.created_by !== student_creator.id) {
                        return res.status(403).json({
                            success: false,
                            message: "Forbidden",
                        });
                    }
                    await services_1.DocumentServiceInstance.removeRequest(request.id);
                    return res.json({
                        success: true,
                        removed: [this.responseRemovedItem(request.request_uid, "REQUEST")],
                    });
                }
                if (document_uid) {
                    const document = await services_1.DocumentServiceInstance.getDocumentByUID(document_uid);
                    if (!document || document.student_id !== student_creator.id) {
                        return res.status(403).json({
                            success: false,
                            message: "Forbidden",
                        });
                    }
                    await services_1.DocumentServiceInstance.newRequest(document.id, null, "REMOVE_DOCUMENT", student_creator.id);
                    const request = await services_1.DocumentServiceInstance.getLastRequestByDocumentAndType(document.id, "REMOVE_DOCUMENT", student_creator.id);
                    const serializedRequest = request
                        ? await this.serializeRequest(request)
                        : null;
                    return res.json({
                        success: true,
                        removed: [this.responseRemovedItem(document.document_uid, "DOCUMENT")],
                        document: serializedRequest,
                    });
                }
            }
            // =========================
            // MODERATOR
            // =========================
            if (student_creator.is_moderator) {
                if (request_uid) {
                    const request = await services_1.DocumentServiceInstance.getRequestByUID(request_uid);
                    if (!request) {
                        return res.status(404).json({
                            success: false,
                            message: "Request not found",
                        });
                    }
                    await services_1.DocumentServiceInstance.removeRequest(request.id);
                    return res.json({
                        success: true,
                        removed: [this.responseRemovedItem(request.request_uid, "REQUEST")],
                    });
                }
                if (document_uid) {
                    const document = await services_1.DocumentServiceInstance.getDocumentByUID(document_uid);
                    if (!document) {
                        return res.status(404).json({
                            success: false,
                            message: "Document not found",
                        });
                    }
                    await services_1.DocumentServiceInstance.removeDocument(document.id);
                    return res.json({
                        success: true,
                        removed: [this.responseRemovedItem(document.document_uid, "DOCUMENT")],
                    });
                }
            }
            return res.status(400).json({
                success: false,
                message: "Invalid request",
            });
        }
        catch (error) {
            console.error("Error in delete:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
    // =========================
    // GET
    // =========================
    // =========================
    // GET
    // =========================
    async get(req, res) {
        try {
            const student_creator = await this.getCurrentStudent(req, res);
            if (!student_creator) {
                return;
            }
            let documents = [];
            let requests = [];
            if (student_creator.is_moderator) {
                const group = req.group;
                if (!group) {
                    return res.status(404).json({
                        success: false,
                        message: "Group not found",
                    });
                }
                documents =
                    await services_1.DocumentServiceInstance.getDocumentGroup(group.id);
                requests =
                    await services_1.DocumentServiceInstance.getRequestGroup(group.id);
            }
            else {
                documents =
                    await services_1.DocumentServiceInstance.getStudentDocument(student_creator.id);
                requests =
                    await services_1.DocumentServiceInstance.getStudentRequest(student_creator.id);
            }
            const result = await this.serializeCollection(documents, requests);
            if (!result) {
                return res.status(400).json({
                    success: false,
                    message: "Document Not Found",
                });
            }
            return res.json({
                success: true,
                data: result
            });
        }
        catch (error) {
            console.error("Error in get:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
    // =========================
    // APPROVE
    // =========================
    async approve(req, res) {
        try {
            const student_creator = await this.getCurrentStudent(req, res);
            if (!student_creator) {
                return;
            }
            if (!student_creator.is_moderator) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden",
                });
            }
            const { request_uid } = req.body;
            const request = await services_1.DocumentServiceInstance.getRequestByUID(request_uid);
            if (!request) {
                return res.status(404).json({
                    success: false,
                    message: "Request not found",
                });
            }
            // REMOVE DOCUMENT
            if (request.request_type === "REMOVE_DOCUMENT") {
                if (!request.document_id) {
                    return res.status(404).json({
                        success: false,
                        message: "Document not found",
                    });
                }
                await services_1.DocumentServiceInstance.removeDocument(request.document_id);
                await services_1.DocumentServiceInstance.removeRequest(request.id);
            }
            // CREATE DOCUMENT
            if (request.request_type === "CREATE_DOCUMENT") {
                if (!request.payload) {
                    return res.status(404).json({
                        success: false,
                        message: "payload not found",
                    });
                }
                const payload = JSON.parse(request.payload);
                const doc_id = await services_1.DocumentServiceInstance.newDocument(request.created_by, payload.document_type, payload.description, "approved", payload.start_date, payload.end_date, request.created_by, student_creator.id);
                await services_1.DocumentServiceInstance.approveDocument(doc_id, student_creator.id);
                await services_1.DocumentServiceInstance.removeRequest(request.id);
            }
            // CHANGE DATE
            if (request.request_type === "CHANGE_DATE_DOCUMENT") {
                if (!request.document_id) {
                    return res.status(404).json({
                        success: false,
                        message: "Document not found",
                    });
                }
                if (!request.payload) {
                    return res.status(404).json({
                        success: false,
                        message: "payload not found",
                    });
                }
                const payload = JSON.parse(request.payload);
                await services_1.DocumentServiceInstance.changeDatesDocument(request.document_id, payload.start_date, payload.end_date);
                await services_1.DocumentServiceInstance.approveDocument(request.document_id, student_creator.id);
                await services_1.DocumentServiceInstance.removeRequest(request.id);
            }
            return res.json({
                success: true,
            });
        }
        catch (error) {
            console.error("Error in approve:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
    async changeDates(req, res) {
        try {
            const student_creator = await this.getCurrentStudent(req, res);
            if (!student_creator) {
                return;
            }
            const { document_uid, start_date, end_date } = req.body;
            const document = await services_1.DocumentServiceInstance.getDocumentByUID(document_uid);
            if (!document) {
                return res.status(404).json({
                    success: false,
                    message: "Document not found",
                });
            }
            // =========================
            // MODERATOR
            // =========================
            if (student_creator.is_moderator) {
                await services_1.DocumentServiceInstance.changeDatesDocument(document.id, start_date, end_date);
                await services_1.DocumentServiceInstance.approveDocument(document.id, student_creator.id);
                const updatedDocument = await services_1.DocumentServiceInstance.getDocumentByID(document.id);
                const serializedDocument = updatedDocument
                    ? await this.serializeDocument(updatedDocument)
                    : null;
                return res.json({
                    success: true,
                    document: serializedDocument,
                });
            }
            // =========================
            // STUDENT
            // =========================
            if (document.student_id !== student_creator.id) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden",
                });
            }
            const request_id = await services_1.DocumentServiceInstance.newRequest(document.id, JSON.stringify({
                start_date,
                end_date
            }), "CHANGE_DATE_DOCUMENT", student_creator.id);
            const request = await services_1.DocumentServiceInstance.getRequestByID(request_id);
            const serializedRequest = request
                ? await this.serializeRequest(request)
                : null;
            return res.json({
                success: true,
                document: serializedRequest,
            });
        }
        catch (error) {
            console.error("Error in changeDates:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
}
exports.DocumentController = DocumentController;
