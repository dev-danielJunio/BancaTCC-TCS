import type { ModalidadeBanca } from './Banca';
import type { PeriodoLetivo } from './PeriodoLetivo';

export interface HorarioBanca {
  modalidade: ModalidadeBanca;
  inicio: string;
  duracao: string;
  sala: string;
  link: string;
}

export type ErrosHorario = Partial<Record<keyof HorarioBanca, string>>;

function linkValido(link: string) {
  try {
    const url = new URL(link);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validarHorario(horario: HorarioBanca): ErrosHorario {
  const erros: ErrosHorario = {};
  const duracao = Number(horario.duracao);
  if (!horario.inicio || Number.isNaN(new Date(horario.inicio).getTime())) erros.inicio = 'Informe a data e a hora.';
  if (!Number.isSafeInteger(duracao) || duracao < 1) erros.duracao = 'Informe a duração em minutos.';
  if (horario.modalidade !== 'REMOTA' && !horario.sala) erros.sala = 'Selecione uma sala.';
  if (horario.modalidade !== 'PRESENCIAL' && !linkValido(horario.link)) erros.link = 'Informe um link remoto válido.';
  return erros;
}

export function diaDentroDoPeriodo(dia: string, periodo: PeriodoLetivo) {
  return dia >= periodo.inicio_agendamento && dia <= periodo.fim_agendamento;
}

export function dadosDoHorario(horario: HorarioBanca) {
  return {
    modalidade: horario.modalidade,
    dataHoraInicio: new Date(horario.inicio).toISOString(),
    duracaoMinutos: Number(horario.duracao),
    salaId: horario.modalidade === 'REMOTA' ? null : Number(horario.sala),
    linkRemoto: horario.modalidade === 'PRESENCIAL' ? '' : horario.link.trim(),
  };
}
