import { randomUUID } from 'node:crypto'
import type {
  CreateUserInput,
  IUserRepository,
} from '../../interfaces/user-repository.interface.js'
import type { User } from '../../types/user.types.js'

export class FakeUserRepository implements IUserRepository {
  private users = new Map<string, User>()

  async create(data: CreateUserInput): Promise<User> {
    const now = new Date()
    const user: User = {
      id: randomUUID(),
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role ?? 'USER',
      createdAt: now,
      updatedAt: now,
    }
    this.users.set(user.id, user)
    return Promise.resolve(user)
  }

  async findByEmail(email: string): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.email === email) return Promise.resolve(user)
    }
    return Promise.resolve(null)
  }

  async findById(id: string): Promise<User | null> {
    return Promise.resolve(this.users.get(id) ?? null)
  }

  /** Test-only helper, not part of the interface. */
  seed(user: User): void {
    this.users.set(user.id, user)
  }
}
