import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

/** class-validator evalúa de abajo hacia arriba: "es obligatorio" se reporta primero. */
export class LoginQueryDto {
  @MaxLength(150, { message: 'username admite máximo 150 caracteres' })
  @IsString({ message: 'username debe ser texto' })
  @IsNotEmpty({ message: 'username es obligatorio' })
  username: string;

  @MaxLength(100, { message: 'password admite máximo 100 caracteres' })
  @IsString({ message: 'password debe ser texto' })
  @IsNotEmpty({ message: 'password es obligatorio' })
  password: string;
}
