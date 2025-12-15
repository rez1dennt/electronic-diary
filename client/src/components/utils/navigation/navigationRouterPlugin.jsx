// utils/navigation/navigationRouterPlugin.jsx
class NavigationRouterPluginClass {
    constructor() {
        console.log("🔄 NavigationRouterPlugin создан");
        this.routes = [];
        this.containers = new Map();
    }

    register({ path, container, index, access, label, icon, group }) {
        console.log("📝 Регистрация маршрута:", { path, container, index, label });
        this.routes.push({ 
            path, 
            container, 
            index, 
            access: access || (() => true), // По умолчанию доступ есть
            label,
            icon,
            group: group || container
        });
    }

    registerContainer({ id, label, priority }) {
        console.log("📦 Регистрация контейнера:", { id, label });
        this.containers.set(id, { id, label, priority: priority || id });
    }

    resolve(pathname, auth) {
        console.log("🔍 Поиск маршрута для:", pathname, "auth:", auth);
        
        for (let i = 0; i < this.routes.length; i++) {
            const route = this.routes[i];

            let match = false;
            if (typeof route.path === "string") {
                match = pathname === route.path;
            } else if (route.path instanceof RegExp) {
                match = route.path.test(pathname);
            }

            console.log(`  Проверка ${i}: ${route.path} -> ${match}`);
            
            if (!match) continue;

            // Проверка доступа
            if (route.access && !route.access(auth, pathname)) {
                console.log(`  ❌ Нет доступа для маршрута ${i}`);
                continue;
            }

            console.log("✅ Найден маршрут:", route);
            return route;
        }

        console.log("❌ Маршрут не найден");
        return null;
    }

    getAvailableContainers(pathname, auth) {
        console.log("📊 getAvailableContainers для:", pathname, "auth:", auth);
        const containers = new Set();
        
        for (const route of this.routes) {
            let match = false;
            if (typeof route.path === "string") {
                match = pathname === route.path;
            } else if (route.path instanceof RegExp) {
                match = route.path.test(pathname);
            }
            
            console.log(`  Маршрут ${route.path}: ${match ? 'совпадает' : 'не совпадает'}`);
            
            if (!match) continue;
            
            // Проверка доступа
            if (route.access && !route.access(auth, pathname)) {
                console.log(`  ❌ Нет доступа, пропускаем контейнер ${route.container}`);
                continue;
            }
            
            containers.add(route.container);
        }
        
        const result = Array.from(containers).sort();
        console.log("📊 Доступные контейнеры:", result);
        return result;
    }

    getNavigationState(pathname, auth) {
        console.log("🎯 getNavigationState для:", pathname);
        const resolved = this.resolve(pathname, auth);
        
        const state = {
            activeContainer: resolved?.container ?? 0,
            activeIndex: resolved?.index ?? 0,
            availableContainers: this.getAvailableContainers(pathname, auth)
        };
        
        console.log("🎯 Состояние навигации:", state);
        return state;
    }

    getContainerItems(containerId, pathname, auth) {
        console.log("📦 getContainerItems для контейнера:", containerId, "путь:", pathname);
        
        const items = this.routes
            .filter(route => {
                if (route.container !== containerId) return false;
                
                // Для аккаунта показываем все ссылки если пользователь авторизован
                if (containerId === 0) {
                    return auth.user ? true : false;
                }
                
                // Проверяем соответствие пути
                let match = false;
                if (typeof route.path === "string") {
                    // Для точных путей аккаунта
                    if (containerId === 0) return true;
                    
                    // Для групповых путей проверяем контекст
                    if (pathname.includes('/group/') && route.path.includes('/group/')) {
                        return true;
                    }
                    return pathname === route.path;
                } else if (route.path instanceof RegExp) {
                    match = route.path.test(pathname);
                }
                
                if (!match) return false;
                
                // Проверка доступа
                if (route.access && !route.access(auth, pathname)) {
                    console.log(`  ❌ Нет доступа для элемента ${route.label}`);
                    return false;
                }
                
                return true;
            })
            .sort((a, b) => a.index - b.index)
            .map(route => ({
                path: typeof route.path === 'string' 
                    ? route.path 
                    : this.getDynamicPath(route.path, pathname),
                label: route.label,
                icon: route.icon,
                isActive: this.isActiveRoute(route, pathname, auth)
            }));
        
        console.log(`📦 Элементы контейнера ${containerId}:`, items);
        return items;
    }

    isActiveRoute(route, pathname, auth) {
        const resolved = this.resolve(pathname, auth);
        const isActive = resolved?.container === route.container && resolved?.index === route.index;
        console.log(`📍 isActiveRoute ${route.label}: ${isActive}`);
        return isActive;
    }

    getDynamicPath(pattern, currentPath) {
        if (typeof pattern === 'string') return pattern;
        
        const match = currentPath.match(/\/group\/([^/]+)/);
        if (match) {
            const groupId = match[1];
            // Преобразуем регулярное выражение в строку пути
            let path = pattern.toString();
            path = path.replace('/^', '');
            path = path.replace('$/', '');
            path = path.replace(/\\\//g, '/');
            path = path.replace(/\\?/g, '');
            path = path.replace(/\\\$/g, '');
            path = path.replace(/\[\^\/\]\+/g, groupId);
            path = path.replace(/\[^\/\]\+/g, groupId);
            
            console.log(`🔗 Преобразовано: ${pattern} -> ${path}`);
            return path;
        }
        
        return '/';
    }

    getNavigationGroups(pathname, auth) {
        console.log("👥 getNavigationGroups для:", pathname, "auth:", auth);
        const groups = new Map();
        
        // ВАЖНО: Сначала добавляем все доступные группы
        const availableContainers = this.getAvailableContainers(pathname, auth);
        console.log("👥 Доступные контейнеры для групп:", availableContainers);
        
        // Добавляем контейнеры, которые есть в availableContainers
        for (const containerId of availableContainers) {
            const containerConfig = this.containers.get(containerId);
            groups.set(containerId, {
                id: containerId,
                label: containerConfig?.label || `Группа ${containerId}`,
                items: []
            });
        }
        
        // Добавляем элементы в группы
        for (const route of this.routes) {
            // Пропускаем если контейнер не в доступных
            if (!availableContainers.includes(route.container)) {
                continue;
            }
            
            // Проверяем соответствие пути
            let match = false;
            if (typeof route.path === "string") {
                match = pathname === route.path;
            } else if (route.path instanceof RegExp) {
                match = route.path.test(pathname);
            }
            
            // Для контейнера аккаунта показываем все элементы
            if (route.container === 0 && auth.user) {
                match = true;
            }
            
            if (!match) continue;
            
            // Проверка доступа
            if (route.access && !route.access(auth, pathname)) {
                continue;
            }
            
            const groupKey = route.group || route.container;
            
            if (!groups.has(groupKey)) {
                const containerConfig = this.containers.get(groupKey);
                groups.set(groupKey, {
                    id: groupKey,
                    label: containerConfig?.label || `Группа ${groupKey}`,
                    items: []
                });
            }
            
            const group = groups.get(groupKey);
            group.items.push({
                path: typeof route.path === 'string' 
                    ? route.path 
                    : this.getDynamicPath(route.path, pathname),
                label: route.label,
                icon: route.icon,
                isActive: this.isActiveRoute(route, pathname, auth),
                container: route.container,
                index: route.index
            });
        }
        
        // Сортируем группы по приоритету и элементы по индексу
        const result = Array.from(groups.values())
            .filter(group => group.items.length > 0) // Убираем пустые группы
            .sort((a, b) => {
                const aPriority = this.containers.get(a.id)?.priority || 0;
                const bPriority = this.containers.get(b.id)?.priority || 0;
                return aPriority - bPriority;
            })
            .map(group => ({
                ...group,
                items: group.items.sort((a, b) => a.index - b.index)
            }));
        
        console.log("👥 Итоговые группы навигации:", result);
        return result;
    }

    // Метод для отладки - показывает все зарегистрированные маршруты
    debugRoutes() {
        console.log("🐛 ДЕБАГ ВСЕХ МАРШРУТОВ:");
        console.log("Всего маршрутов:", this.routes.length);
        this.routes.forEach((route, i) => {
            console.log(`  ${i}. Путь: ${route.path}, Контейнер: ${route.container}, Индекс: ${route.index}, Метка: ${route.label}`);
        });
        
        console.log("Всего контейнеров:", this.containers.size);
        this.containers.forEach((container, id) => {
            console.log(`  Контейнер ${id}: ${container.label}, Приоритет: ${container.priority}`);
        });
    }
}

// Создаем экземпляр плагина
export const NavigationRouterPlugin = new NavigationRouterPluginClass();

// Экспортируем также класс для тестов
export { NavigationRouterPluginClass };

console.log("✅ NavigationRouterPlugin экспортирован");