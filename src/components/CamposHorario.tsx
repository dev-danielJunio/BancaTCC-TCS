import type { ModalidadeBanca } from '../models/Banca';
import type { ErrosHorario, HorarioBanca } from '../models/HorarioBanca';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';
import { formatarData } from '../models/PeriodoLetivo';
import type { Sala } from '../models/Sala';
import Input from './Input';
import Select from './Select';

interface CamposHorarioProps {
  horario: HorarioBanca;
  salas: Sala[];
  erros?: ErrosHorario;
  periodo?: PeriodoLetivo;
  configurarLocal?: boolean;
  onChange: (horario: HorarioBanca) => void;
}

const modalidades = [
  { value: 'PRESENCIAL', label: 'Presencial' },
  { value: 'REMOTA', label: 'Remota' },
  { value: 'HIBRIDA', label: 'Híbrida' },
];

export default function CamposHorario({ horario, salas, erros = {}, periodo, configurarLocal = false, onChange }: CamposHorarioProps) {
  return (
    <>
      <div className="row">
        {!configurarLocal && (
          <div className="col-12 col-md-7">
            <Input id="inicio-banca" label="Data e hora" type="datetime-local" value={horario.inicio} error={erros.inicio}
              min={periodo ? periodo.inicio_agendamento + 'T00:00' : undefined}
              max={periodo ? periodo.fim_agendamento + 'T23:59' : undefined}
              aria-describedby={periodo ? 'janela-agendamento' : undefined}
              onChange={(event) => onChange({ ...horario, inicio: event.target.value })} />
            {periodo && (
              <p id="janela-agendamento" className="small text-body-secondary">
                Agendamento de {formatarData(periodo.inicio_agendamento)} a {formatarData(periodo.fim_agendamento)} · {periodo.descricao}
              </p>
            )}
          </div>
        )}
        <div className={configurarLocal ? 'col-12' : 'col-12 col-md-5'}>
          <Input id="duracao-banca" label="Duração (minutos)" type="number" min={1} value={horario.duracao} error={erros.duracao}
            onChange={(event) => onChange({ ...horario, duracao: event.target.value })} />
        </div>
      </div>
      <Select id="modalidade-banca" label="Modalidade" options={modalidades} value={horario.modalidade}
        onChange={(event) => onChange({ ...horario, modalidade: event.target.value as ModalidadeBanca })} />
      {horario.modalidade !== 'REMOTA' && (
        <Select id="sala-banca" label="Sala" value={horario.sala} error={erros.sala}
          options={[{ value: '', label: 'Selecione a sala' }, ...salas.map((sala) => ({
            value: sala.id, label: sala.nome + ' · Bloco ' + sala.bloco,
          }))]}
          onChange={(event) => onChange({ ...horario, sala: event.target.value })} />
      )}
      {horario.modalidade !== 'PRESENCIAL' && (
        <Input id="link-banca" label="Link remoto" type="url" value={horario.link} error={erros.link}
          onChange={(event) => onChange({ ...horario, link: event.target.value })} />
      )}
    </>
  );
}
