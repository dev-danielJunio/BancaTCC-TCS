import type { PeriodoLetivo } from '../models/PeriodoLetivo';
import { criarCrudService } from './crudService';

export const periodoService = criarCrudService<PeriodoLetivo>('/periodos');
