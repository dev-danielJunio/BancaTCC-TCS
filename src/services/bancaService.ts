import { request } from './api';
import { membroService } from './membroService';
import type { PapelBanca } from '../models/MembroBanca';
import type { Banca, NovaBanca } from '../models/Banca';

export const bancaService = {
  listar: () => request<Banca[]>('/bancas'),
  buscarPorId: (id: number) => request<Banca>(`/bancas/${id}`),
  criar: (dados: NovaBanca) =>
    request<Banca>('/bancas', { method: 'POST', body: JSON.stringify(dados) }),
  atualizar: (id: number, dados: Partial<Banca>) =>
    request<Banca>(`/bancas/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),
  excluir: (id: number) => request<void>(`/bancas/${id}`, { method: 'DELETE' }),
};

export async function solicitarBanca(dados: NovaBanca, membros: { professorId: number; papel: PapelBanca }[]) {
  const banca = await bancaService.criar(dados);
  const membrosCriados: number[] = [];

  try {
    for (const membro of membros) {
      const cadastrado = await membroService.criar({
        ...membro, bancaId: banca.id, status_convite: 'PENDENTE',
      });
      membrosCriados.push(cadastrado.id);
    }
    return banca;
  } catch {
    await Promise.allSettled(membrosCriados.map((id) => membroService.excluir(id)));
    await bancaService.excluir(banca.id);
    throw new Error('Não foi possível registrar os membros da banca. Tente novamente.');
  }
}
