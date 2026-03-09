import {
    getDocuments,
    newDocument,
    deleteDocument,
    approveDocument,
    changeDocument
} from "../responces/documents";
import { toISODateString } from "../../components/Plugins/Functions.jsx";

class DocumentService {

    constructor() { }

    // =========================
    // GET DOCUMENTS
    // =========================

    async getDocuments(group_uid) {
        try {
            const response = await getDocuments(group_uid);

            if (response.success) {
                return {
                    success: true,
                    data: response.data
                };
            }

            return { success: false };

        } catch (error) {
            console.error("Get documents error:", error);

            return {
                success: false,
                error: error.message
            };
        }
    }

    // =========================
    // CREATE DOCUMENT
    // =========================

    async createDocument(group_uid, student_uid, document_type, description, start_date, end_date) {
        try {
            const normalizedStartDate = toISODateString(start_date);
            const normalizedEndDate = end_date ? toISODateString(end_date) : null;

            if (!normalizedStartDate || (end_date && !normalizedEndDate)) {
                return {
                    success: false,
                    error: "Invalid date format",
                };
            }

            const response = await newDocument(
                group_uid,
                student_uid,
                document_type,
                description,
                normalizedStartDate,
                normalizedEndDate
            );

            if (response.success) {
                return {
                    success: true,
                    document: response.document
                };
            }

            return { success: false };

        } catch (error) {
            console.error("Create document error:", error);

            return {
                success: false,
                error: error.message
            };
        }
    }

    // =========================
    // DELETE DOCUMENT
    // =========================

    async deleteDocument(group_uid, request_uid = null, document_uid = null) {
        try {
            const response = await deleteDocument(
                group_uid,
                request_uid,
                document_uid
            );

            if (response.success) {
                return {
                    success: true,
                    document: response.document,
                    removed: response.removed || [],
                };
            }

            return { success: false };

        } catch (error) {
            console.error("Delete document error:", error);

            return {
                success: false,
                error: error.message
            };
        }
    }

    // =========================
    // APPROVE DOCUMENT
    // =========================

    async approveDocument(group_uid, request_uid) {
        try {
            const response = await approveDocument(group_uid, request_uid);

            if (response.success) {
                return {
                    success: true,
                    document: response.document,
                };
            }

            return { success: false };

        } catch (error) {
            console.error("Approve document error:", error);

            return {
                success: false,
                error: error.message
            };
        }
    }

    // =========================
    // CHANGE DOCUMENT DATES
    // =========================

    async changeDates(group_uid, document_uid, start_date, end_date) {
        try {
            const normalizedStartDate = toISODateString(start_date);
            const normalizedEndDate = end_date ? toISODateString(end_date) : null;

            if (!normalizedStartDate || (end_date && !normalizedEndDate)) {
                return {
                    success: false,
                    error: "Invalid date format",
                };
            }

            const response = await changeDocument(
                group_uid,
                document_uid,
                normalizedStartDate,
                normalizedEndDate
            );

            if (response.success) {
                return {
                    success: true,
                    document: response.document,
                };
            }

            return { success: false };

        } catch (error) {
            console.error("Change document error:", error);

            return {
                success: false,
                error: error.message
            };
        }
    }

}

export const DocumentServiceInstance = new DocumentService();
