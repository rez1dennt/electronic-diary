// secureVault.js
import { DatabaseManager } from './DatabaseManager.jsx'

class SecureVault {
    constructor() {
        this.accountKey = null
        this.cache = new Map()
    }

    // ===== Account Key =====
    async loadAccountKey() {
        const key = await DatabaseManager.get('keys', 'account_key')
        if (key) {
            this.accountKey = key
            return true
        }
        return false
    }

    async saveAccountKey(key) {
        this.accountKey = key
        await DatabaseManager.set('keys', 'account_key', key)
    }

    getAccountKey() {
        return this.accountKey
    }

    clearAccountKey() {
        this.accountKey = null
        return DatabaseManager.delete('keys', 'account_key')
    }

    // ===== Data =====
    async saveEncryptedData(id, value) {
        await DatabaseManager.set('data', id, value)
        this.cache.set(id, value)
    }

    async getEncryptedData(id) {
        if (this.cache.has(id)) {
            return this.cache.get(id)
        }

        const value = await DatabaseManager.get('data', id)
        if (value) {
            this.cache.set(id, value)
        }
        return value
    }

    clearAll() {
        this.cache.clear()
        return Promise.all([
            DatabaseManager.clear('keys'),
            DB.clear('data')
        ])
    }
}

export const vault = new SecureVault()
