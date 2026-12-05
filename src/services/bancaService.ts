import { request } from './api';
import type { PapelBanca } from '../models/MembroBanca';
import type { Banca, NovaBanca, StatusBanca } from '../models/Banca';
import { criarCrudService } from './crudService';

type NovoHorario = Pick<Banca, 'modalidade' | 'dataHoraInicio' | 'duracaoMinutos' | 'salaId' | 'linkRemoto'>;

export const bancaService = {
  ...criarCrudService<Banca>('/bancas'),
  gerenciar(id: number, status: StatusBanca, horario?: NovoHorario) {
    return request<Banca>('/gerenciar-banca/' + id, {
      method: 'PATCH', body: JSON.stringify({ status, horario }),
    });
  },
};

export function solicitarBanca(dados: NovaBanca, membros: { professorId: number; papel: PapelBanca }[]) {
  return request<Banca>('/solicitar-banca', { method: 'POST', body: JSON.stringify({ dados, membros }) });
}
