import type { Disponibilidade } from '../models/Disponibilidade';
import { criarCrudService } from './crudService';
import { request } from './api';

export const disponibilidadeService = {
  ...criarCrudService<Disponibilidade>('/disponibilidades'),
  listarDoProfessor: (professorId: number) =>
    request<Disponibilidade[]>('/disponibilidades?professorId=' + professorId + '&_sort=inicio'),
};
