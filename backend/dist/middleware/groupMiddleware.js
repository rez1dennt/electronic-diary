"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.groupAccessMiddleware = groupAccessMiddleware;
const services_1 = require("../services");
function groupAccessMiddleware(paramName = 'id') {
    return async (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    error: 'Authentication required'
                });
            }
            const groupUID = req.params[paramName];
            if (!groupUID) {
                return res.status(400).json({
                    success: false,
                    error: 'Group UID is required'
                });
            }
            if (!/^[0-9a-fA-F-]+$/.test(groupUID)) {
                return next(); // Пропустить, если это не настоящий id
            }
            const group = await services_1.AccountServiceInstance.isOwnGroupByUID(req.user.account_uid, groupUID);
            if (!group) {
                return res.status(403).json({
                    success: false,
                    error: 'Access to this group is forbidden'
                });
            }
            // 🔥 КЛЮЧЕВОЕ
            req.group = group;
            next();
        }
        catch (error) {
            console.error('Group access middleware error:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    };
}
