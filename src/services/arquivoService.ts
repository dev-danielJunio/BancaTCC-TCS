import type { ArquivoTcc } from '../models/ArquivoTcc';
import { criarCrudService } from './crudService';
import { request } from './api';

export const arquivoService = {
  ...criarCrudService<ArquivoTcc>('/arquivos'),
  listarDoTcc: (tccId: number) => request<ArquivoTcc[]>('/arquivos?tccId=' + tccId + '&_sort=versao&_order=desc'),
};
