import bcrypt from 'bcrypt';
import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import { Facility } from '../entities/Facility';
import { CarrierCompany } from '../entities/CarrierCompany';
import { UserRole } from '../types/enums';
import { LoginInput, RegisterInput } from '../validators/auth.validator';
import { badRequest, conflict, unauthorized } from '../utils/errors';
import { signJwt } from '../utils/jwt';

const BCRYPT_ROUNDS = 12;

export interface AuthResult {
  token: string;
  user: Omit<User, 'passwordHash'>;
}

function sanitizeUser(user: User): Omit<User, 'passwordHash'> {
  const { passwordHash: _removed, ...safe } = user;
  return safe;
}

export async function registerUser(input: RegisterInput): Promise<AuthResult> {
  const userRepo = AppDataSource.getRepository(User);
  const email = input.email.trim().toLowerCase();

  const existing = await userRepo.findOne({ where: { email } });
  if (existing) {
    throw conflict('An account with this email already exists');
  }

  let facilityId: string | null = null;
  let carrierCompanyId: string | null = null;

  if (input.role === UserRole.ADMIN) {
    if (input.facilityId || input.carrierCompanyId) {
      throw badRequest('Admin accounts cannot be linked to a facility or carrier company');
    }
  } else if (input.role === UserRole.DOCK_MANAGER) {
    if (!input.facilityId || input.carrierCompanyId) {
      throw badRequest('Dock managers must provide facilityId and no carrierCompanyId');
    }
    const facility = await AppDataSource.getRepository(Facility).findOne({
      where: { id: input.facilityId },
    });
    if (!facility || !facility.isActive) {
      throw badRequest('Assigned facility does not exist or is inactive');
    }
    facilityId = facility.id;
  } else if (input.role === UserRole.CARRIER_REP) {
    if (!input.carrierCompanyId || input.facilityId) {
      throw badRequest('Carrier representatives must provide carrierCompanyId and no facilityId');
    }
    const company = await AppDataSource.getRepository(CarrierCompany).findOne({
      where: { id: input.carrierCompanyId },
    });
    if (!company) {
      throw badRequest('Assigned carrier company does not exist');
    }
    carrierCompanyId = company.id;
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  const user = userRepo.create({
    email,
    passwordHash,
    fullName: input.fullName.trim(),
    role: input.role,
    facilityId,
    carrierCompanyId,
    isActive: true,
  });

  const saved = await userRepo.save(user);

  const token = signJwt({
    userId: saved.id,
    email: saved.email,
    role: saved.role,
    facilityId: saved.facilityId,
    carrierCompanyId: saved.carrierCompanyId,
  });

  return { token, user: sanitizeUser(saved) };
}

export async function loginUser(input: LoginInput): Promise<AuthResult> {
  const userRepo = AppDataSource.getRepository(User);
  const email = input.email.trim().toLowerCase();

  const user = await userRepo.findOne({
    where: { email },
    relations: ['facility', 'carrierCompany'],
  });

  if (!user) {
    throw unauthorized('Invalid email or password');
  }

  if (!user.isActive) {
    throw unauthorized('This account has been deactivated. Contact a platform administrator.');
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw unauthorized('Invalid email or password');
  }

  const token = signJwt({
    userId: user.id,
    email: user.email,
    role: user.role,
    facilityId: user.facilityId,
    carrierCompanyId: user.carrierCompanyId,
  });

  return { token, user: sanitizeUser(user) };
}

export async function getCurrentUser(userId: string): Promise<Omit<User, 'passwordHash'> | null> {
  const userRepo = AppDataSource.getRepository(User);
  const user = await userRepo.findOne({
    where: { id: userId },
    relations: ['facility', 'carrierCompany'],
  });
  return user ? sanitizeUser(user) : null;
}
