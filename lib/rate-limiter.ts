import AsyncStorage from '@react-native-async-storage/async-storage';

interface RateLimitConfig {
  maxAttempts: number;
  windowMs: number;
  blockDurationMs?: number;
}

interface RateLimitRecord {
  attempts: number;
  firstAttempt: number;
  blockedUntil?: number;
}

const RATE_LIMIT_PREFIX = 'rate_limit_';

export class RateLimiter {
  private config: RateLimitConfig;
  private key: string;

  constructor(identifier: string, config: RateLimitConfig) {
    this.key = `${RATE_LIMIT_PREFIX}${identifier}`;
    this.config = config;
  }

  async checkLimit(): Promise<{ allowed: boolean; remainingAttempts: number; resetTime?: number }> {
    try {
      const now = Date.now();
      const recordStr = await AsyncStorage.getItem(this.key);

      let record: RateLimitRecord = recordStr
        ? this.safeJsonParse(recordStr, { attempts: 0, firstAttempt: now })
        : { attempts: 0, firstAttempt: now };

      if (record.blockedUntil && record.blockedUntil > now) {
        return {
          allowed: false,
          remainingAttempts: 0,
          resetTime: record.blockedUntil,
        };
      }

      const windowExpired = now - record.firstAttempt > this.config.windowMs;

      if (windowExpired) {
        record = { attempts: 0, firstAttempt: now };
      }

      if (record.attempts >= this.config.maxAttempts) {
        const blockUntil = now + (this.config.blockDurationMs || this.config.windowMs);
        record.blockedUntil = blockUntil;
        await AsyncStorage.setItem(this.key, JSON.stringify(record));

        return {
          allowed: false,
          remainingAttempts: 0,
          resetTime: blockUntil,
        };
      }

      return {
        allowed: true,
        remainingAttempts: this.config.maxAttempts - record.attempts,
      };
    } catch (error) {
      return {
        allowed: true,
        remainingAttempts: this.config.maxAttempts,
      };
    }
  }

  async recordAttempt(): Promise<void> {
    try {
      const now = Date.now();
      const recordStr = await AsyncStorage.getItem(this.key);

      let record: RateLimitRecord = recordStr
        ? this.safeJsonParse(recordStr, { attempts: 0, firstAttempt: now })
        : { attempts: 0, firstAttempt: now };

      const windowExpired = now - record.firstAttempt > this.config.windowMs;

      if (windowExpired) {
        record = { attempts: 1, firstAttempt: now };
      } else {
        record.attempts += 1;
      }

      await AsyncStorage.setItem(this.key, JSON.stringify(record));
    } catch (error) {
      // Silently fail
    }
  }

  async reset(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.key);
    } catch (error) {
      // Silently fail
    }
  }

  private safeJsonParse<T>(json: string, defaultValue: T): T {
    try {
      return JSON.parse(json) as T;
    } catch {
      return defaultValue;
    }
  }
}

export const createLoginRateLimiter = (email: string) => {
  return new RateLimiter(`login_${email}`, {
    maxAttempts: 5,
    windowMs: 15 * 60 * 1000,
    blockDurationMs: 30 * 60 * 1000,
  });
};

export const createPasswordResetRateLimiter = (email: string) => {
  return new RateLimiter(`password_reset_${email}`, {
    maxAttempts: 3,
    windowMs: 60 * 60 * 1000,
    blockDurationMs: 60 * 60 * 1000,
  });
};

export const create2FARateLimiter = (userId: string) => {
  return new RateLimiter(`2fa_${userId}`, {
    maxAttempts: 5,
    windowMs: 15 * 60 * 1000,
    blockDurationMs: 30 * 60 * 1000,
  });
};

export const createInviteRateLimiter = (userId: string) => {
  return new RateLimiter(`invite_${userId}`, {
    maxAttempts: 10,
    windowMs: 60 * 60 * 1000,
  });
};
