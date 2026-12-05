import type { PeriodoLetivo } from '../models/PeriodoLetivo';
import { periodoService } from '../services/periodoService';
import Cadastro from './cadastros/Cadastro';
import FormularioPeriodo from './periodos/FormularioPeriodo';

function formatarData(data: string) {
  return data.split('-').reverse().join('/');
}

const colunas = [
  { chave: 'descricao', titulo: 'Período', render: (periodo: PeriodoLetivo) => periodo.descricao },
  { chave: 'inicio', titulo: 'Início', render: (periodo: PeriodoLetivo) => formatarData(periodo.inicio_agendamento) },
  { chave: 'fim', titulo: 'Fim', render: (periodo: PeriodoLetivo) => formatarData(periodo.fim_agendamento) },
  { chave: 'pre-banca', titulo: 'Prazo pré-banca', render: (periodo: PeriodoLetivo) => formatarData(periodo.prazo_envio_pre_banca) },
  { chave: 'final', titulo: 'Prazo final', render: (periodo: PeriodoLetivo) => formatarData(periodo.prazo_envio_versao_final) },
];

export default function Periodos() {
  return (
    <Cadastro
      titulo="Períodos letivos"
      entidade="período letivo"
      artigo="o"
      servico={periodoService}
      colunas={colunas}
      identificar={(periodo) => periodo.descricao}
      renderFormulario={(props) => <FormularioPeriodo {...props} />}
    />
  );
}
