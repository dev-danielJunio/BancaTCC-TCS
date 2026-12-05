import type { MembroBanca } from '../models/MembroBanca';
import { criarCrudService } from './crudService';
import { request } from './api';

export const membroService = {
  ...criarCrudService<MembroBanca>('/membrosBanca'),
  listarDaBanca: (bancaId: number) => request<MembroBanca[]>('/membrosBanca?bancaId=' + bancaId),
  listarDoProfessor: (professorId: number) => request<MembroBanca[]>('/membrosBanca?professorId=' + professorId),
};
