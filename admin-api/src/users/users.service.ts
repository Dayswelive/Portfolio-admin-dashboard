import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { Role, User } from '@prisma/client';
import { BaseCrudService } from '../common/crud/base-crud.service';
import { PrismaService } from '../prisma/prisma.service';
import { UserQueryDto } from './dto/user.dto';

@Injectable()
export class UsersService extends BaseCrudService<User> {
  protected readonly modelName = 'user';
  protected readonly searchFields = ['email', 'name'];
  protected readonly sortableFields = ['email', 'name', 'role', 'lastLogin', 'createdAt'];

  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected buildWhere(query: UserQueryDto) {
    return query.role ? { role: query.role } : {};
  }

  async create(dto: Record<string, any>) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('A user with that email already exists');
    return super.create(dto);
  }

  async update(id: string, dto: Record<string, any>) {
    if (dto.email) {
      const clash = await this.prisma.user.findUnique({ where: { email: dto.email } });
      if (clash && clash.id !== id) throw new ConflictException('A user with that email already exists');
    }
    // Never let the last usable admin be demoted or switched off.
    if (dto.role !== undefined || dto.isActive !== undefined) {
      const target = await this.findOne(id);
      const losingAdmin =
        target.role === Role.ADMIN &&
        ((dto.role !== undefined && dto.role !== Role.ADMIN) || dto.isActive === false);
      if (losingAdmin) await this.assertNotLastAdmin(id);
    }
    return super.update(id, dto);
  }

  async remove(id: string, actingUserId?: string) {
    if (actingUserId && actingUserId === id) {
      throw new BadRequestException('You cannot delete your own account');
    }
    const target = await this.findOne(id);
    if (target.role === Role.ADMIN) await this.assertNotLastAdmin(id);
    return super.remove(id);
  }

  private async assertNotLastAdmin(excludeId: string) {
    const others = await this.prisma.user.count({
      where: { role: Role.ADMIN, isActive: true, id: { not: excludeId } },
    });
    if (others === 0) {
      throw new BadRequestException('At least one active admin must remain');
    }
  }
}
