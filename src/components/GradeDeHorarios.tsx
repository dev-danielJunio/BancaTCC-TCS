import { useEffect, useRef, useState } from 'react';
import { horarioNoFormulario } from '../models/Banca';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';

interface GradeDeHorariosProps {
  periodo: PeriodoLetivo;
  escolhido: string;
  verificarHorario: (horario: string) => string;
  onChange: (horario: string) => void;
  mensagem: string;
  agora: number;
}

const diasPorPagina = 4;
const milissegundosPorDia = 24 * 60 * 60_000;
const formatoDia = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' });
const horasDoDia = Array.from({ length: 48 }, (_, indice) => {
  const hora = String(Math.floor(indice / 2)).padStart(2, '0');
  return hora + (indice % 2 === 0 ? ':00' : ':30');
});

export default function GradeDeHorarios({ periodo, escolhido, verificarHorario, onChange, mensagem, agora }: GradeDeHorariosProps) {
  const [pagina, setPagina] = useState(0);
  const rolagem = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const quadro = rolagem.current;
    if (!quadro) return;
    const linha = quadro.querySelector('button:enabled')?.closest('tr') ??
      quadro.querySelector<HTMLTableRowElement>('tr[data-hora="08:00"]');
    const cabecalho = quadro.querySelector('thead');
    if (linha && cabecalho) quadro.scrollTop = linha.offsetTop - cabecalho.offsetHeight;
  }, [agora, mensagem, pagina]);
  const hoje = Date.parse(horarioNoFormulario(new Date(agora).toISOString()).slice(0, 10));
  const inicio = Date.parse(periodo.inicio_agendamento);
  const fim = Date.parse(periodo.fim_agendamento);
  if (!Number.isFinite(inicio) || !Number.isFinite(fim) || inicio > fim) {
    return <p className="text-body-secondary small mb-0" role="status">Confira a janela de agendamento do período.</p>;
  }

  const primeiroDia = Math.min(Math.max(hoje, inicio), fim);
  const totalDeDias = (fim - primeiroDia) / milissegundosPorDia + 1;
  const ultimaPagina = Math.ceil(totalDeDias / diasPorPagina) - 1;
  const paginaAtual = Math.min(pagina, ultimaPagina);
  const deslocamento = paginaAtual * diasPorPagina;
  const dias = Array.from({ length: Math.min(diasPorPagina, totalDeDias - deslocamento) }, (_, indice) => {
    const data = new Date(primeiroDia + (deslocamento + indice) * milissegundosPorDia);
    const dia = data.toISOString().slice(0, 10);
    return {
      dia,
      rotulo: formatoDia.format(data),
    };
  });
  const linhas = horasDoDia.map((hora) => ({
    hora,
    opcoes: dias.map(({ dia }) => {
      const horario = dia + 'T' + hora;
      return { horario, motivo: verificarHorario(horario) };
    }),
  }));
  const temHorarioLivre = linhas.some(({ opcoes }) => opcoes.some(({ motivo }) => !motivo));
  const lembrete = mensagem || (temHorarioLivre ? '' : 'Os dias exibidos estão sem horários livres.');

  return (
    <>
      {lembrete && <p className="small text-body-secondary mb-2" role="status">{lembrete}</p>}
      <div className="grade-rolagem" ref={rolagem} role="region" aria-label="Consultar horários" tabIndex={0}>
        <table className="grade-horarios" aria-label="Grade de horários">
          <thead>
            <tr>
              {dias.map(({ dia, rotulo }) => <th key={dia} scope="col">{rotulo}</th>)}
            </tr>
          </thead>
          <tbody>
            {linhas.map(({ hora, opcoes }) => (
              <tr key={hora} data-hora={hora}>
                {opcoes.map(({ horario, motivo }) => (
                  <td key={horario}>
                    <button type="button" className="btn grade-hora" disabled={Boolean(motivo)}
                      title={motivo || undefined} aria-pressed={!motivo && horario === escolhido}
                      onClick={() => onChange(horario)}>{hora}</button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grade-legenda small text-body-secondary d-flex flex-wrap gap-3 mt-2">
        <span><span className="grade-legenda-livre">Livre</span> Todos os membros disponíveis</span>
        <span><span className="grade-legenda-indisponivel">Indisponível</span> Horário bloqueado</span>
      </div>
      {ultimaPagina > 0 && (
        <div className="d-flex justify-content-between gap-2 mt-3">
          <button type="button" className="btn btn-sm btn-outline-secondary" disabled={paginaAtual === 0}
            onClick={() => setPagina(paginaAtual - 1)}>Dias anteriores</button>
          <button type="button" className="btn btn-sm btn-outline-secondary" disabled={paginaAtual === ultimaPagina}
            onClick={() => setPagina(paginaAtual + 1)}>Próximos dias</button>
        </div>
      )}
    </>
  );
}
