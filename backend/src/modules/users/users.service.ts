import { Injectable } from '@nestjs/common';
import { UpdateUserDto } from './users.dto';

@Injectable()
export class UsersService {
  async findAll() {
    // TODO: Fetch from database via Prisma
    return [];
  }

  async findById(id: string) {
    // TODO: Fetch single user from database
    return null;
  }

  async update(id: string, updateUserInput: UpdateUserDto) {
    // TODO: Update user in database
    return { id, ...updateUserInput };
  }

  async remove(id: string) {
    // TODO: Delete user from database
    return { success: true };
  }
}
