import type { PrismaClient } from '../../../generated/prisma/client.js'
import type {
  CreateUserInput,
  IUserRepository,
} from '../../interfaces/user-repository.interface.js'
import type { User } from '../../types/user.types.js'

/**
 * NOTE: This file cannot be type-checked or run in the sandbox this
 * project was built in — see README "Known Limitations". It imports
 * from `generated/prisma`, which only exists after `npx prisma
 * generate` has been run somewhere with normal internet access
 * (Prisma's CLI needs to download an engine binary it couldn't reach
 * here). The code below is written directly against Prisma Client's
 * documented API and mirrors the interface's contract exactly; the
 * interface itself (and every consumer of it) is fully tested via
 * `FakeUserRepository` — see user.repository.fake.ts.
 */
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: CreateUserInput): Promise<User> {
    return this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role ?? 'USER',
      },
    })
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } })
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } })
  }
}
