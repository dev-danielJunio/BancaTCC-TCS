import type { PeriodoLetivo } from '../models/PeriodoLetivo';
import { formatarData } from '../models/PeriodoLetivo';
import type { Tcc } from '../models/Tcc';

interface InformacoesTccProps {
  tcc: Tcc;
  docentes: { id: number; nome: string }[];
  periodo?: PeriodoLetivo;
  mostrarPrazosPdf?: boolean;
}

function PrazosTcc({ periodo, mostrarPrazosPdf }: { periodo: PeriodoLetivo; mostrarPrazosPdf: boolean }) {
  return (
    <>
      {periodo.inicio_agendamento && periodo.fim_agendamento && (
        <div>
          <dt>Janela de agendamento</dt>
          <dd>{formatarData(periodo.inicio_agendamento)} a {formatarData(periodo.fim_agendamento)}</dd>
        </div>
      )}
      {mostrarPrazosPdf && periodo.prazo_envio_pre_banca && (
        <div>
          <dt>Prazo da pré-banca</dt>
          <dd>{formatarData(periodo.prazo_envio_pre_banca)}</dd>
        </div>
      )}
      {mostrarPrazosPdf && periodo.prazo_envio_versao_final && (
        <div>
          <dt>Prazo da versão final</dt>
          <dd>{formatarData(periodo.prazo_envio_versao_final)}</dd>
        </div>
      )}
    </>
  );
}

export default function InformacoesTcc({
  tcc, docentes, periodo, mostrarPrazosPdf = false,
}: InformacoesTccProps) {
  const orientador = docentes.find((docente) => docente.id === tcc.orientadorId);
  const coorientador = docentes.find((docente) => docente.id === tcc.coorientadorId);

  return (
    <>
      <dl className="metadados-tcc dados-tcc">
        <div>
          <dt>Orientador</dt>
          <dd>{orientador?.nome ?? (tcc.orientadorId ? 'Professor ' + tcc.orientadorId : 'A definir')}</dd>
        </div>
        <div>
          <dt>Coorientador</dt>
          <dd>{coorientador?.nome ?? (tcc.coorientadorId ? 'Professor ' + tcc.coorientadorId : 'Sem coorientador')}</dd>
        </div>
        <div>
          <dt>Período letivo</dt>
          <dd>{periodo?.descricao ?? 'A definir'}</dd>
        </div>
        {periodo && <PrazosTcc periodo={periodo} mostrarPrazosPdf={mostrarPrazosPdf} />}
      </dl>
      {(tcc.resumo || tcc.palavras_chave) && (
        <div className="descricao-tcc">
          {tcc.resumo && (
            <>
              <h3 className="h6 mb-1">Resumo</h3>
              <p className="mb-2">{tcc.resumo}</p>
            </>
          )}
          {tcc.palavras_chave && (
            <p className="small text-body-secondary mb-0"><strong>Palavras-chave</strong> {tcc.palavras_chave}</p>
          )}
        </div>
      )}
    </>
  );
}
