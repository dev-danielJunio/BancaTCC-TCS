import type { Aluno } from '../models/Aluno';
import { request } from './api';

export const alunoService = {
  async buscarPelaConta(usuarioId: number) {
    const [aluno] = await request<Aluno[]>('/alunos?usuarioId=' + usuarioId);
    return aluno;
  },
};
