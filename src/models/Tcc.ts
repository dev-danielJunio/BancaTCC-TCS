export type StatusTcc =
  | 'EM_ANDAMENTO'
  | 'APTO_BANCA'
  | 'AGENDADO'
  | 'APROVADO'
  | 'APROVADO_COM_RESSALVAS'
  | 'REPROVADO'
  | 'CONCLUIDO';

export interface Tcc {
  id: number;
  alunoId: number;
  orientadorId: number;
  coorientadorId?: number;
  periodoId: number;
  titulo: string;
  resumo: string;
  palavras_chave: string;
  status: StatusTcc;
  criado_em: string;
}
