export type ModalidadeBanca = 'PRESENCIAL' | 'REMOTA' | 'HIBRIDA';
export type StatusBanca = 'SOLICITADA' | 'CONFIRMADA' | 'REALIZADA' | 'CANCELADA' | 'REAGENDADA';
export type ResultadoBanca = 'APROVADO' | 'APROVADO_COM_RESSALVAS' | 'REPROVADO';

export interface Banca {
  id: number;
  tccId: number;
  salaId: number | null;          // nulo quando a banca é remota
  arquivoAvaliadoId: number;
  dataHoraInicio: string;         // ISO 8601, ex.: "2026-11-25T10:00:00"
  duracaoMinutos: number;
  modalidade: ModalidadeBanca;
  linkRemoto?: string;
  status: StatusBanca;
  notaFinal?: number;
  resultado?: ResultadoBanca;
  prazoCorrecoes?: string;
  criadoEm?: string;
}

export type NovaBanca = Omit<Banca, 'id' | 'notaFinal' | 'resultado'>;

export function temConflitoDeSala(
  bancas: Banca[],
  salaId: number | null,
  dataHoraInicio: string,
  duracaoMinutos: number,
  ignorarId?: number,
) {
  if (salaId === null) return false;
  const inicio = new Date(dataHoraInicio).getTime();
  const fim = inicio + duracaoMinutos * 60_000;

  return bancas.some((banca) => {
    if (banca.id === ignorarId || banca.salaId !== salaId || banca.status === 'CANCELADA') {
      return false;
    }
    const outroInicio = new Date(banca.dataHoraInicio).getTime();
    const outroFim = outroInicio + banca.duracaoMinutos * 60_000;
    return inicio < outroFim && fim > outroInicio;
  });
}

export function horarioNoFormulario(data: string) {
  const local = new Date(data);
  local.setMinutes(local.getMinutes() - local.getTimezoneOffset());
  return local.toISOString().slice(0, 16);
}

export function podeAvaliar(banca: Banca, agora = Date.now()) {
  if (banca.status === 'REALIZADA') return true;
  return banca.status === 'CONFIRMADA' && new Date(banca.dataHoraInicio).getTime() <= agora;
}
