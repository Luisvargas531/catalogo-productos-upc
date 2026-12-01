import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginQueryDto {
  @IsString({ message: 'username debe ser texto' })
  @IsNotEmpty({ message: 'username es obligatorio' })
  @MaxLength(150, { message: 'username admite máximo 150 caracteres' })
  username: string;

  @IsString({ message: 'password debe ser texto' })
  @IsNotEmpty({ message: 'password es obligatorio' })
  @MaxLength(100, { message: 'password admite máximo 100 caracteres' })
  password: string;
}
