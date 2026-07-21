import { IsOptional, IsString, IsIn } from 'class-validator';

export class QueryTasksDto {
  @IsOptional()
  @IsIn(['all', 'done', 'undone'])
  status?: string = 'all';

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(['priority'])
  sort_by?: string;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: string = 'asc';
}
