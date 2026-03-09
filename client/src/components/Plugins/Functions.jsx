export const capitalize = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};


export const formatDateRU = (dateString, showYear = true) => {
    if (!dateString) return "";

    const months = [
        "января", "февраля", "марта", "апреля", "мая", "июня",
        "июля", "августа", "сентября", "октября", "ноября", "декабря"
    ];

    let day, month, year;

    // формат YYYY-MM-DD
    if (dateString.includes("-")) {
        const parts = dateString.split("-");
        year = parts[0];
        month = parseInt(parts[1], 10) - 1;
        day = parseInt(parts[2], 10);
    }

    // формат DD.MM.YY или DD.MM.YYYY
    if (dateString.includes(".")) {
        const parts = dateString.split(".");
        day = parseInt(parts[0], 10);
        month = parseInt(parts[1], 10) - 1;
        year = parts[2];

        if (year.length === 2) {
            year = "20" + year;
        }
    }

    if (!months[month]) return dateString;

    return showYear
        ? `${day} ${months[month]} ${year}`
        : `${day} ${months[month]}`;
};