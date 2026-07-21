import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { Prisma } from '../generated/client';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryTasksDto) {
    const where: Prisma.TaskWhereInput = {};

    // Filter by status
    if (query.status === 'done') {
      where.done = true;
    } else if (query.status === 'undone') {
      where.done = false;
    }

    // Search by title (case-insensitive)
    if (query.search) {
      where.title = { contains: query.search, mode: 'insensitive' };
    }

    // Sort
    const orderBy: Prisma.TaskOrderByWithRelationInput | undefined =
      query.sort_by === 'priority'
        ? { priority: query.order === 'desc' ? 'desc' : 'asc' }
        : { createdAt: 'desc' };

    return this.prisma.task.findMany({ where, orderBy });
  }

  async create(dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        title: dto.title,
        priority: dto.priority ?? 5,
      },
    });
  }

  async update(id: string, dto: UpdateTaskDto) {
    const existingTask = await this.prisma.task.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingTask) {
      throw new NotFoundException(`Task with id "${id}" not found`);
    }

    return this.prisma.task.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    const deleteResult = await this.prisma.task.deleteMany({
      where: { id },
    });

    if (deleteResult.count === 0) {
      throw new NotFoundException(`Task with id "${id}" not found`);
    }
  }
}
