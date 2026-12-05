import Button from './Button';
import Card from './Card';
import GradeDeHorarios from './GradeDeHorarios';
import { formatarData } from '../models/PeriodoLetivo';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';

interface SelecionarHorarioBancaProps {
  periodo: PeriodoLetivo;
  horario: string;
  erro?: string;
  mensagem: string;
  agora: number;
  verificarHorario: (inicio: string) => string;
  atualizando: boolean;
  onChange: (inicio: string) => void;
  onAtualizar: () => void;
}

export default function SelecionarHorarioBanca({
  periodo, horario, erro, mensagem, agora, verificarHorario, atualizando, onChange, onAtualizar,
}: SelecionarHorarioBancaProps) {
  return (
    <Card title="Horários com todos os membros disponíveis">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <p className="small text-body-secondary mb-0">
          {formatarData(periodo.inicio_agendamento)} a {formatarData(periodo.fim_agendamento)} · {periodo.descricao}
        </p>
        <Button variant="outline-secondary" size="sm" disabled={atualizando} onClick={onAtualizar}>
          {atualizando ? 'Atualizando…' : 'Atualizar horários'}
        </Button>
      </div>
      <GradeDeHorarios periodo={periodo} escolhido={horario} mensagem={mensagem} agora={agora}
        verificarHorario={verificarHorario} onChange={onChange} />
      {erro && <p className="text-danger small mt-2 mb-0">{erro}</p>}
    </Card>
  );
}
