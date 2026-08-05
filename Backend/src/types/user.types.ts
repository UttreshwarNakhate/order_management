export type Role = 'USER' | 'ADMIN'

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: Role
  createdAt: Date
  updatedAt: Date
}

/** User shape safe to send to a client — password omitted. */
export type PublicUser = Omit<User, 'password'>

export function toPublicUser(user: User): PublicUser {
  const { password: _password, ...publicUser } = user
  return publicUser
}
