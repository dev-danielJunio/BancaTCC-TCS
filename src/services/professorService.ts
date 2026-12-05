import type { Professor } from '../models/Professor';
import { criarCrudService } from './crudService';
import { request } from './api';
import { listarContasProfessor } from './usuarioService';

export const professorService = {
  ...criarCrudService<Professor>('/professores'),
  async buscarPelaConta(usuarioId: number) {
    const [professor] = await request<Professor[]>('/professores?usuarioId=' + usuarioId);
    return professor;
  },
  async listarComNome() {
    const [professores, contas] = await Promise.all([
      request<Professor[]>('/professores'),
      listarContasProfessor(),
    ]);
    return professores.map((professor) => ({
      ...professor,
      nome: contas.find((conta) => conta.id === professor.usuarioId)?.nome ?? professor.siape,
    }));
  },
};
