import { request } from './api';

type DadosCadastro<T> = Omit<T, 'id'>;

export function criarCrudService<T extends { id: number }>(rota: string) {
  return {
    listar: () => request<T[]>(rota),
    buscarPorId: (id: number) => request<T>(`${rota}/${id}`),
    criar: (dados: DadosCadastro<T>) =>
      request<T>(rota, { method: 'POST', body: JSON.stringify(dados) }),
    atualizar: (id: number, dados: Partial<DadosCadastro<T>>) =>
      request<T>(`${rota}/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),
    excluir: async (id: number): Promise<void> => {
      await request<unknown>(`${rota}/${id}`, { method: 'DELETE' });
    },
  };
}
