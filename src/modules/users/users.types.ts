export type Role = 'admin' | 'user'
export type UserType = 'student' | 'instructor'

export interface User {
  id: string
  email: string
  passwordHash: string
  firstName: string
  lastName: string
  role: Role
  type: UserType | null
  createdAt: string
}

export interface CreateUserInput {
  email: string
  passwordHash: string
  firstName: string
  lastName: string
  role: Role
  type: UserType | null
}
