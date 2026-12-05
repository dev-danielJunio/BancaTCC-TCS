import type { Sala } from '../models/Sala';
import { criarCrudService } from './crudService';

export const salaService = criarCrudService<Sala>('/salas');
