import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Role } from '@prisma/client';
import { InvestmentsService } from './investments.service';
import {
  CreateInvestmentDto,
  InvestmentQueryDto,
  UpdateInvestmentDto,
} from './dto/investment.dto';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('investments')
export class InvestmentsController {
  constructor(private readonly service: InvestmentsService) {}

  @Get()
  list(@Query() query: InvestmentQueryDto) {
    return this.service.list(query);
  }

  @Get('options')
  options() {
    return this.service.options();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOneWithChildren(id);
  }

  @Roles(Role.ADMIN, Role.EDITOR)
  @Post()
  create(@Body() dto: CreateInvestmentDto) {
    return this.service.create(dto);
  }

  @Roles(Role.ADMIN, Role.EDITOR)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateInvestmentDto) {
    return this.service.update(id, dto);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
