export interface Aluno {
  id: number;
  usuarioId: number;
  cursoId: number;
  matricula: string;
}

export interface AlunoComConta extends Aluno {
  nome: string;
  email: string;
}

export interface DadosCadastroAluno {
  nome: string;
  email: string;
  senha: string;
  matricula: string;
  cursoId: number;
}
