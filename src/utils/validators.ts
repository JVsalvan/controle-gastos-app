import { isValidDate } from './dates';

export const validators = {
  required: (value: any) => {
    if (value === null || value === undefined || value === '') return 'Campo obrigatório';
    return null;
  },
  minLength: (min: number) => (value: string) => {
    if (value.length < min) return `Mínimo de ${min} caracteres`;
    return null;
  },
  positiveNumber: (value: string) => {
    const num = parseFloat(value.replace(',', '.'));
    if (isNaN(num) || num <= 0) return 'Valor deve ser maior que 0';
    return null;
  },
  date: (value: string) => {
    if (!isValidDate(value)) return 'Data inválida';
    return null;
  },
  maxLength: (max: number) => (value: string) => {
    if (value.length > max) return `Máximo de ${max} caracteres`;
    return null;
  }
};
