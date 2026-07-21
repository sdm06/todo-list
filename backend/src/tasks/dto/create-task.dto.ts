import { IsString, IsInt, Min, Max, MinLength, MaxLength, IsOptional } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  priority?: number = 5;
}
