import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Role } from '@prisma/client';
import { DistributionsService } from './distributions.service';
import {
  CreateDistributionDto,
  DistributionQueryDto,
  UpdateDistributionDto,
} from './dto/distribution.dto';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('distributions')
export class DistributionsController {
  constructor(private readonly service: DistributionsService) {}

  @Get()
  list(@Query() query: DistributionQueryDto) {
    return this.service.list(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Roles(Role.ADMIN, Role.EDITOR)
  @Post()
  create(@Body() dto: CreateDistributionDto) {
    return this.service.create(dto);
  }

  @Roles(Role.ADMIN, Role.EDITOR)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateDistributionDto) {
    return this.service.update(id, dto);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
