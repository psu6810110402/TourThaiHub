import { Controller, Get, Param, Patch, Body, Delete } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './users.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Get()
  async findAll() {
    const users = await this.usersService.findAll();
    return { message: 'Get all users', data: users };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const user = await this.usersService.findById(id);
    return { message: `Get user ${id}`, data: user };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateUserInput: UpdateUserDto) {
    const user = await this.usersService.update(id, updateUserInput);
    return { message: `Update user ${id}`, data: user };
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const result = await this.usersService.remove(id);
    return { message: `Delete user ${id}`, data: result };
  }
}
