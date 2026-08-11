import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Role } from '@prisma/client';
import { FilingsService } from './filings.service';
import { CreateFilingDto, FilingQueryDto, UpdateFilingDto } from './dto/filing.dto';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('filings')
export class FilingsController {
  constructor(private readonly service: FilingsService) {}

  @Get()
  list(@Query() query: FilingQueryDto) {
    return this.service.list(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Roles(Role.ADMIN, Role.EDITOR)
  @Post()
  create(@Body() dto: CreateFilingDto) {
    return this.service.create(dto);
  }

  @Roles(Role.ADMIN, Role.EDITOR)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateFilingDto) {
    return this.service.update(id, dto);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
