// cookie.js
export const Cookie = {
    get(name) {
        const match = document.cookie.match(
            new RegExp('(^| )' + name + '=([^;]+)')
        )
        return match ? decodeURIComponent(match[2]) : null
    },

    set(name, value, days = 7) {
        const expires = new Date(Date.now() + days * 864e5).toUTCString()
        document.cookie = `${name}=${encodeURIComponent(value)}; path=/; expires=${expires}; SameSite=Lax`
    },

    remove(name) {
        document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`
    }
}
