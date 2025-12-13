

interface Account {
    id: number,
    password: string,
    email: string,
    createdAt: Date,
}

let accounts : Account[] = [
    { id: 1, email: 'mail@mail.ru', password: '123456', createdAt: new Date() }
]

let groupLinks : { accountId: number, groupId: number }[] = []

export const fakeDb = {
    groupLinks: {
        async addUserToGroup(accountId: number, groupId: number): Promise<void> {
            groupLinks.push({ accountId, groupId });
        }
    },

    accounts : {
        async create(date : Omit<Account, 'id' | 'createdAt'>) : Promise<Account> {
                try {
                    const account = { id: accounts.length + 1, createdAt: new Date(), ...date }
                    accounts.push(account)
                    return account
                } catch (error) {
                    throw error
            }
        },

        async findByEmail(email : string) : Promise<Account | undefined> {
            try {
                return accounts.find(account => account.email === email)
            } catch (error) {
                throw error
            }
        },

        async findById(id : number) : Promise<Account | undefined> {
            try {
                return accounts.find(account => account.id === id)
            } catch (error) {
                throw error
            }
        },

        async getAll() : Promise<Account[]> {
            try {
                return accounts
            } catch (error) {
                throw error
            }
        }
        
    }
}