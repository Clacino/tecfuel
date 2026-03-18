export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export const INPUT_LIMITS = {
  NAME: { min: 1, max: 100 },
  EMAIL: { min: 5, max: 255 },
  PASSWORD: { min: 8, max: 128 },
  PHONE: { min: 10, max: 20 },
  CPF: { min: 11, max: 14 },
  CNPJ: { min: 14, max: 18 },
  PLATE: { min: 7, max: 8 },
  CODE: { min: 1, max: 50 },
  OBSERVATIONS: { min: 0, max: 1000 },
  ADDRESS: { min: 5, max: 300 },
  CITY: { min: 2, max: 100 },
  STATE: { min: 2, max: 2 },
  ZIP: { min: 8, max: 9 },
  COMPANY_NAME: { min: 2, max: 200 },
  DESCRIPTION: { min: 0, max: 500 },
};

export function validateStringLength(
  value: string,
  fieldName: string,
  limits: { min: number; max: number }
): ValidationResult {
  const trimmed = value.trim();

  if (trimmed.length < limits.min) {
    return {
      isValid: false,
      error: `${fieldName} deve ter no mínimo ${limits.min} caracteres`,
    };
  }

  if (trimmed.length > limits.max) {
    return {
      isValid: false,
      error: `${fieldName} deve ter no máximo ${limits.max} caracteres`,
    };
  }

  return { isValid: true };
}

export function validateEmail(email: string): ValidationResult {
  const lengthCheck = validateStringLength(email, 'Email', INPUT_LIMITS.EMAIL);
  if (!lengthCheck.isValid) {
    return lengthCheck;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return {
      isValid: false,
      error: 'Email inválido',
    };
  }

  const domainPart = email.split('@')[1];
  if (domainPart && domainPart.includes('..')) {
    return {
      isValid: false,
      error: 'Email inválido',
    };
  }

  return { isValid: true };
}

export function validatePassword(password: string): ValidationResult {
  const lengthCheck = validateStringLength(password, 'Senha', INPUT_LIMITS.PASSWORD);
  if (!lengthCheck.isValid) {
    return lengthCheck;
  }

  if (!/[a-z]/.test(password)) {
    return {
      isValid: false,
      error: 'Senha deve conter pelo menos uma letra minúscula',
    };
  }

  if (!/[A-Z]/.test(password)) {
    return {
      isValid: false,
      error: 'Senha deve conter pelo menos uma letra maiúscula',
    };
  }

  if (!/[0-9]/.test(password)) {
    return {
      isValid: false,
      error: 'Senha deve conter pelo menos um número',
    };
  }

  return { isValid: true };
}

export function validatePhone(phone: string): ValidationResult {
  const digits = phone.replace(/\D/g, '');

  if (digits.length < INPUT_LIMITS.PHONE.min || digits.length > INPUT_LIMITS.PHONE.max) {
    return {
      isValid: false,
      error: 'Telefone inválido',
    };
  }

  return { isValid: true };
}

export function validateNumber(
  value: number,
  fieldName: string,
  min?: number,
  max?: number
): ValidationResult {
  if (isNaN(value) || !isFinite(value)) {
    return {
      isValid: false,
      error: `${fieldName} deve ser um número válido`,
    };
  }

  if (min !== undefined && value < min) {
    return {
      isValid: false,
      error: `${fieldName} deve ser maior ou igual a ${min}`,
    };
  }

  if (max !== undefined && value > max) {
    return {
      isValid: false,
      error: `${fieldName} deve ser menor ou igual a ${max}`,
    };
  }

  return { isValid: true };
}

export function validateConsumption(liters: number, kilometers: number): ValidationResult {
  const litersCheck = validateNumber(liters, 'Litros', 0.1, 10000);
  if (!litersCheck.isValid) {
    return litersCheck;
  }

  const kmCheck = validateNumber(kilometers, 'Quilometragem', 0.1, 100000);
  if (!kmCheck.isValid) {
    return kmCheck;
  }

  const consumption = kilometers / liters;

  if (consumption < 0.1) {
    return {
      isValid: false,
      error: 'Consumo muito baixo. Verifique os valores informados',
    };
  }

  if (consumption > 100) {
    return {
      isValid: false,
      error: 'Consumo muito alto. Verifique os valores informados',
    };
  }

  return { isValid: true };
}

export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '')
    .substring(0, 1000);
}

export function validateDate(date: Date | string): ValidationResult {
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  if (isNaN(dateObj.getTime())) {
    return {
      isValid: false,
      error: 'Data inválida',
    };
  }

  const now = new Date();
  if (dateObj > now) {
    return {
      isValid: false,
      error: 'Data não pode ser futura',
    };
  }

  const minDate = new Date('2000-01-01');
  if (dateObj < minDate) {
    return {
      isValid: false,
      error: 'Data muito antiga',
    };
  }

  return { isValid: true };
}

export function validateAssetData(data: {
  name: string;
  code?: string;
  plate?: string;
}): ValidationResult {
  const nameCheck = validateStringLength(data.name, 'Nome', INPUT_LIMITS.NAME);
  if (!nameCheck.isValid) {
    return nameCheck;
  }

  if (data.code) {
    const codeCheck = validateStringLength(data.code, 'Código', INPUT_LIMITS.CODE);
    if (!codeCheck.isValid) {
      return codeCheck;
    }
  }

  if (data.plate) {
    const plateCheck = validateStringLength(data.plate, 'Placa', INPUT_LIMITS.PLATE);
    if (!plateCheck.isValid) {
      return plateCheck;
    }
  }

  return { isValid: true };
}

export function validateMeasurementData(data: {
  kilometers: number;
  liters: number;
  date: Date | string;
  observations?: string;
}): ValidationResult {
  const consumptionCheck = validateConsumption(data.liters, data.kilometers);
  if (!consumptionCheck.isValid) {
    return consumptionCheck;
  }

  const dateCheck = validateDate(data.date);
  if (!dateCheck.isValid) {
    return dateCheck;
  }

  if (data.observations) {
    const obsCheck = validateStringLength(
      data.observations,
      'Observações',
      INPUT_LIMITS.OBSERVATIONS
    );
    if (!obsCheck.isValid) {
      return obsCheck;
    }
  }

  return { isValid: true };
}
