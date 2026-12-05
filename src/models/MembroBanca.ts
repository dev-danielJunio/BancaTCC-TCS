export type PapelBanca = 'PRESIDENTE' | 'AVALIADOR' | 'SUPLENTE';

export interface MembroBanca {
  id: number;
  bancaId: number;
  professorId: number;
  papel: PapelBanca;
  status_convite: 'PENDENTE' | 'ACEITO' | 'RECUSADO';
  respondido_em?: string;
}
