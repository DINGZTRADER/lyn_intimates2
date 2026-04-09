function requireString(config: Record<string, unknown>, key: string) {
  const value = config[key];

  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value.trim();
}

function optionalString(config: Record<string, unknown>, key: string) {
  const value = config[key];

  if (typeof value !== 'string') {
    return undefined;
  }

  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}

function parseBoolean(config: Record<string, unknown>, key: string, defaultValue: boolean) {
  const value = optionalString(config, key);

  if (!value) {
    return defaultValue;
  }

  if (!['true', 'false'].includes(value)) {
    throw new Error(`Environment variable ${key} must be "true" or "false"`);
  }

  return value === 'true';
}

function parseNumber(
  config: Record<string, unknown>,
  key: string,
  defaultValue: number,
  minimum = 0,
) {
  const value = optionalString(config, key);

  if (!value) {
    return defaultValue;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < minimum) {
    throw new Error(`Environment variable ${key} must be a number >= ${minimum}`);
  }

  return parsed;
}

function validateUrlList(config: Record<string, unknown>, key: string) {
  const value = optionalString(config, key);

  if (!value) {
    return undefined;
  }

  const entries = value.split(',').map((entry) => entry.trim());

  for (const entry of entries) {
    try {
      new URL(entry);
    } catch {
      throw new Error(`Environment variable ${key} must contain valid URL values`);
    }
  }

  return entries.join(',');
}

export function validateEnv(config: Record<string, unknown>) {
  const nodeEnv = optionalString(config, 'NODE_ENV') ?? 'development';

  if (!['development', 'test', 'production'].includes(nodeEnv)) {
    throw new Error('NODE_ENV must be one of development, test, or production');
  }

  const databaseUrl = requireString(config, 'DATABASE_URL');
  const jwtSecret = requireString(config, 'JWT_SECRET');
  const adminUsername = requireString(config, 'ADMIN_USERNAME');
  const adminPassword = requireString(config, 'ADMIN_PASSWORD');

  try {
    new URL(databaseUrl);
  } catch {
    throw new Error('DATABASE_URL must be a valid connection string');
  }

  if (jwtSecret.length < 12) {
    throw new Error('JWT_SECRET must be at least 12 characters long');
  }

  if (adminPassword.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long');
  }

  const corsOrigin =
    validateUrlList(config, 'CORS_ORIGIN') ??
    (nodeEnv === 'production' ? undefined : 'http://localhost:3000');
  const frontendUrl =
    optionalString(config, 'FRONTEND_URL') ??
    (nodeEnv === 'production' ? undefined : 'http://localhost:3000');

  if (frontendUrl) {
    try {
      new URL(frontendUrl);
    } catch {
      throw new Error('FRONTEND_URL must be a valid URL');
    }
  }

  const whatsappNumber = optionalString(config, 'WHATSAPP_NUMBER');

  if (whatsappNumber && !/^\d{10,15}$/.test(whatsappNumber)) {
    throw new Error('WHATSAPP_NUMBER must contain 10 to 15 digits');
  }

  return {
    ...config,
    NODE_ENV: nodeEnv,
    DATABASE_URL: databaseUrl,
    JWT_SECRET: jwtSecret,
    ADMIN_USERNAME: adminUsername,
    ADMIN_PASSWORD: adminPassword,
    PORT: parseNumber(config, 'PORT', 4000, 1),
    CORS_ORIGIN: corsOrigin,
    FRONTEND_URL: frontendUrl,
    WHATSAPP_NUMBER: whatsappNumber,
    DATABASE_CONNECT_RETRIES: parseNumber(config, 'DATABASE_CONNECT_RETRIES', 5, 1),
    DATABASE_CONNECT_RETRY_DELAY_MS: parseNumber(
      config,
      'DATABASE_CONNECT_RETRY_DELAY_MS',
      3000,
      100,
    ),
    PAYMENT_SIMULATION_MODE: parseBoolean(config, 'PAYMENT_SIMULATION_MODE', false),
    PAYMENT_SIMULATION_AUTO_CAPTURE: parseBoolean(
      config,
      'PAYMENT_SIMULATION_AUTO_CAPTURE',
      false,
    ),
  };
}
