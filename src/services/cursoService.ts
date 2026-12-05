import type { Curso } from '../models/Curso';
import { criarCrudService } from './crudService';

export const cursoService = criarCrudService<Curso>('/cursos');
