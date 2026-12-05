export interface PeriodoLetivo {
  id: number;
  descricao: string;
  inicio_agendamento: string;
  fim_agendamento: string;
  prazo_envio_pre_banca: string;
  prazo_envio_versao_final: string;
}

export function formatarData(data: string) {
  return data.split('-').reverse().join('/');
}
