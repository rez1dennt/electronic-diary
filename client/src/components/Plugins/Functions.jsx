export const capitalize = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const parseDateString = (dateString) => {
    if (!dateString || typeof dateString !== "string") return null;

    const normalized = dateString.trim();
    if (!normalized) return null;

    let day = null;
    let month = null;
    let year = null;

    const isoMatch = normalized.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
        year = Number(isoMatch[1]);
        month = Number(isoMatch[2]);
        day = Number(isoMatch[3]);
    }

    const dotMatch = normalized.match(/^(\d{2})\.(\d{2})\.(\d{2}|\d{4})$/);
    if (dotMatch) {
        day = Number(dotMatch[1]);
        month = Number(dotMatch[2]);
        year = dotMatch[3].length === 2
            ? Number(`20${dotMatch[3]}`)
            : Number(dotMatch[3]);
    }

    if (!day || !month || !year) return null;

    const date = new Date(year, month - 1, day);
    if (
        Number.isNaN(date.getTime()) ||
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }

    return { day, month, year };
};

export const isValidDateInput = (dateString) => {
    return Boolean(
        typeof dateString === "string" &&
        dateString.trim().match(/^\d{2}\.\d{2}\.\d{4}$/) &&
        parseDateString(dateString)
    );
};

export const toISODateString = (dateString) => {
    const parsed = parseDateString(dateString);
    if (!parsed) return null;

    const day = String(parsed.day).padStart(2, "0");
    const month = String(parsed.month).padStart(2, "0");

    return `${parsed.year}-${month}-${day}`;
};

export const formatDateNumeric = (dateString) => {
    const parsed = parseDateString(dateString);
    if (!parsed) return dateString || "";

    const day = String(parsed.day).padStart(2, "0");
    const month = String(parsed.month).padStart(2, "0");

    return `${day}.${month}.${parsed.year}`;
};

export const formatDateRU = (dateString, showYear = true) => {
    const parsed = parseDateString(dateString);
    if (!parsed) return dateString || "";

    const months = [
        "января", "февраля", "марта", "апреля", "мая", "июня",
        "июля", "августа", "сентября", "октября", "ноября", "декабря"
    ];

    const monthIndex = parsed.month - 1;
    if (!months[monthIndex]) return dateString;

    return showYear
        ? `${parsed.day} ${months[monthIndex]} ${parsed.year}`
        : `${parsed.day} ${months[monthIndex]}`;
};
