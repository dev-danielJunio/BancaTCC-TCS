import type { Tcc } from '../models/Tcc';
import { criarCrudService } from './crudService';
import { request } from './api';

export const tccService = {
  ...criarCrudService<Tcc>('/tccs'),
  listarDoAluno: (alunoId: number) => request<Tcc[]>('/tccs?alunoId=' + alunoId),
  listarDoOrientador: (orientadorId: number) => request<Tcc[]>('/tccs?orientadorId=' + orientadorId),
};
