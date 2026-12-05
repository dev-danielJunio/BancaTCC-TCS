import type { ModalidadeBanca } from '../models/Banca';
import type { ErrosHorario, HorarioBanca } from '../models/HorarioBanca';
import type { Sala } from '../models/Sala';
import Input from './Input';
import Select from './Select';

interface CamposHorarioProps {
  horario: HorarioBanca;
  salas: Sala[];
  erros?: ErrosHorario;
  onChange: (horario: HorarioBanca) => void;
}

const modalidades = [
  { value: 'PRESENCIAL', label: 'Presencial' },
  { value: 'REMOTA', label: 'Remota' },
  { value: 'HIBRIDA', label: 'Híbrida' },
];

export default function CamposHorario({ horario, salas, erros = {}, onChange }: CamposHorarioProps) {
  return (
    <>
      <div className="row">
        <div className="col-12 col-md-7">
          <Input id="inicio-banca" label="Data e hora" type="datetime-local" value={horario.inicio} error={erros.inicio}
            onChange={(event) => onChange({ ...horario, inicio: event.target.value })} />
        </div>
        <div className="col-12 col-md-5">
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
