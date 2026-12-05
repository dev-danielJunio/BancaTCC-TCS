import type { Aluno, AlunoComConta, DadosCadastroAluno } from '../models/Aluno';
import type { Usuario } from '../models/Usuario';
import { request } from './api';

export const alunoService = {
  async listar() {
    const [alunos, contas] = await Promise.all([
      request<Aluno[]>('/alunos'),
      request<Pick<Usuario, 'id' | 'nome' | 'email'>[]>('/usuarios?perfil=ALUNO'),
    ]);

    return alunos.map((aluno): AlunoComConta => {
      const conta = contas.find((usuario) => usuario.id === aluno.usuarioId);
      return { ...aluno, nome: conta?.nome ?? 'Conta não encontrada', email: conta?.email ?? '—' };
    });
  },

  cadastrar(dados: DadosCadastroAluno) {
    return request<AlunoComConta>('/cadastro-aluno', {
      method: 'POST', body: JSON.stringify(dados),
    });
  },

  atualizar(id: number, dados: Pick<Aluno, 'matricula' | 'cursoId'>) {
    return request<Aluno>(`/alunos/${id}`, { method: 'PATCH', body: JSON.stringify(dados) });
  },

  async excluir(id: number) {
    await request<unknown>(`/alunos/${id}`, { method: 'DELETE' });
  },

  async buscarPelaConta(usuarioId: number) {
    const [aluno] = await request<Aluno[]>('/alunos?usuarioId=' + usuarioId);
    return aluno;
  },
};
