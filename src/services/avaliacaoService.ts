import type { Avaliacao } from '../models/Avaliacao';
import { criarCrudService } from './crudService';
import { request } from './api';

export const avaliacaoService = {
  ...criarCrudService<Avaliacao>('/avaliacoes'),
  async buscarDoMembro(membroBancaId: number) {
    const [registro] = await request<Avaliacao[]>('/avaliacoes?membroBancaId=' + membroBancaId);
    return registro;
  },
};
