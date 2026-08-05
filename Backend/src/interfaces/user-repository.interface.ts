import type { Role, User } from '../types/user.types.js'

export interface CreateUserInput {
  name: string
  email: string
  password: string
  role?: Role
}

export interface IUserRepository {
  create(data: CreateUserInput): Promise<User>
  findByEmail(email: string): Promise<User | null>
  findById(id: string): Promise<User | null>
}
