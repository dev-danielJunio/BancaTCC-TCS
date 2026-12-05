export type TitulacaoProfessor = 'ESPECIALISTA' | 'MESTRE' | 'DOUTOR';

export const opcoesTitulacao = [
  { value: 'ESPECIALISTA', label: 'Especialista' },
  { value: 'MESTRE', label: 'Mestre' },
  { value: 'DOUTOR', label: 'Doutor' },
] as const;

export interface Professor {
  id: number;
  usuarioId: number;
  siape: string;
  titulacao: TitulacaoProfessor;
  area_atuacao: string;
  externo: boolean;
  instituicao_origem: string;
}

export interface DadosCadastroProfessor extends Omit<Professor, 'id' | 'usuarioId'> {
  nome: string;
  email: string;
  senha: string;
}
