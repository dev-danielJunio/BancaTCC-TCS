import type { Avaliacao } from '../models/Avaliacao';
import type { Banca } from '../models/Banca';
import { criarCrudService } from './crudService';
import { request } from './api';

export const avaliacaoService = {
  ...criarCrudService<Avaliacao>('/avaliacoes'),
  registrar(usuarioId: number, dados: Omit<Avaliacao, 'id' | 'registrada_em'>) {
    return request<Banca>('/avaliar-banca', {
      method: 'POST', body: JSON.stringify({ ...dados, usuarioId }),
    });
  },
  async listarDosMembros(ids: number[]) {
    if (ids.length === 0) return [];
    const filtro = new URLSearchParams();
    for (const id of ids) filtro.append('membroBancaId', String(id));
    return request<Avaliacao[]>('/avaliacoes?' + filtro.toString());
  },
  async buscarDoMembro(membroBancaId: number) {
    const [registro] = await request<Avaliacao[]>('/avaliacoes?membroBancaId=' + membroBancaId);
    return registro;
  },
};
