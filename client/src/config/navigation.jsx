export const navbarConfig = {

    timetable: {
        default: [
            { label: "Домой", active: true, to: ({ groupId }) => `/group/${groupId}/` },
            { label: "Изменить", action: "timetable.edit" },
        ],
        edit: [
            { label: "Отмена", action: "timetable.cancel" },
            {
                label: "Сохранить",
                action: "timetable.save",
                disabled: (meta) => !meta.dirty,
            },
        ],
    },

    groupHome: {
        default: [
            { label: "Пары", to: ({ groupId }) => `/group/${groupId}/timetable` },
            { label: "Группа", to: ({ groupId }) => `/group/${groupId}/group` },
        ],
        gradeView: [
            { label: "Назад", active: true, action: "home.closeGradeView" },
        ],
    },

    groupModerator: {
        default: [
            { label: "Пары", to: ({ groupId }) => `/group/${groupId}/timetable` },
            { label: "Домой", active: true, to: ({ groupId }) => `/group/${groupId}/` },
        ],
        gradeView: [
            { label: "Назад", action: "home.closeGradeView" },
        ],
    },

    account: {
        default: [
            { label: "Настройки", to: "/settings" },
        ],
    },

    settings: {
        default: [
            { label: "Аккаунт", to: "/account" },
        ],
    },
};
