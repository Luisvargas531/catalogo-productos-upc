import { Role } from '../users/user.entity';

/**
 * Usuarios exigidos por el PDF §7 (HU-01 #6). Son credenciales exclusivas del
 * entorno local de evaluación. Se guardan como hash bcrypt (DT-06).
 */
export const SEED_USERS: ReadonlyArray<{
  username: string;
  password: string;
  role: Role;
}> = [
  { username: 'admin@prueba.local', password: 'Admin123!', role: 'admin' },
  {
    username: 'manager@prueba.local',
    password: 'Manager123!',
    role: 'manager',
  },
];

export const BCRYPT_ROUNDS = 10;
