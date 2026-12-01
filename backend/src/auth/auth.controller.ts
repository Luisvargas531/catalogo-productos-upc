import { Controller, Get, Query } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from './decorators';
import { LoginQueryDto } from './dto/login-query.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /**
   * GET /auth/login?username=...&password=...  →  { accessToken }
   * Contrato exigido por el PDF §7. Riesgo documentado en DT-16: las
   * credenciales viajan en la URL; la API no registra query strings.
   */
  @Public()
  @Get('login')
  login(@Query() query: LoginQueryDto): Promise<{ accessToken: string }> {
    return this.auth.login(query.username, query.password);
  }
}
