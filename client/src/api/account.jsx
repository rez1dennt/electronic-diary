
export const getGroupsFromLocalStorage = () => {
    try {
        const groups = localStorage.getItem('account_groups');
        return groups ? JSON.parse(groups) : [];
    } catch (error) {
        console.error('Error parsing groups from localStorage:', error);
        return [];
    }
}