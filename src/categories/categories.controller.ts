import { Controller, Get, Body, Param, ParseIntPipe, UseInterceptors } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { PaginationDto } from '../common/dto';
import { CountInterceptor } from '../common/interceptors/count.interceptor';

@UseInterceptors(CountInterceptor)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get('getAll')
  getAll(@Body() dto: PaginationDto) {
    return this.categoriesService.findAll(dto);
  }

  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.findOne(id);
  }
}
