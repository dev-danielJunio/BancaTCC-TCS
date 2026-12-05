import { useState } from 'react';
import type { FormEvent } from 'react';
import FormularioCadastro from '../../components/FormularioCadastro';
import Input from '../../components/Input';
import type { PeriodoLetivo } from '../../models/PeriodoLetivo';
import type { FormularioCadastroProps } from '../cadastros/Cadastro';

const camposData = [
  { nome: 'inicio_agendamento', label: 'Início do agendamento' },
  { nome: 'fim_agendamento', label: 'Fim do agendamento' },
  { nome: 'prazo_envio_pre_banca', label: 'Prazo do PDF pré-banca' },
  { nome: 'prazo_envio_versao_final', label: 'Prazo da versão final' },
] as const;

type DadosPeriodo = Omit<PeriodoLetivo, 'id'>;
type ErrosPeriodo = Partial<Record<keyof DadosPeriodo, string>>;

export default function FormularioPeriodo({
  registro, ocupado, erro, onSave, onCancel,
}: FormularioCadastroProps<PeriodoLetivo>) {
  const [campos, setCampos] = useState<DadosPeriodo>({
    descricao: registro?.descricao ?? '',
    inicio_agendamento: registro?.inicio_agendamento ?? '',
    fim_agendamento: registro?.fim_agendamento ?? '',
    prazo_envio_pre_banca: registro?.prazo_envio_pre_banca ?? '',
    prazo_envio_versao_final: registro?.prazo_envio_versao_final ?? '',
  });
  const [erros, setErros] = useState<ErrosPeriodo>({});

  function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const descricao = campos.descricao.trim();
    const novosErros: ErrosPeriodo = {};

    if (!descricao) novosErros.descricao = 'Informe uma descrição para o período.';
    for (const { nome } of camposData) {
      if (!campos[nome]) novosErros[nome] = 'Informe uma data.';
    }
    if (campos.inicio_agendamento && campos.fim_agendamento &&
        campos.fim_agendamento < campos.inicio_agendamento) {
      novosErros.fim_agendamento = 'O fim deve ser igual ou posterior ao início.';
    }
    if (campos.prazo_envio_pre_banca && campos.prazo_envio_versao_final &&
        campos.prazo_envio_versao_final < campos.prazo_envio_pre_banca) {
      novosErros.prazo_envio_versao_final = 'O prazo final deve ser igual ou posterior ao prazo pré-banca.';
    }
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    void onSave({ ...campos, descricao });
  }

  return (
    <FormularioCadastro ocupado={ocupado} erro={erro} onSubmit={salvar} onCancel={onCancel}>
      <Input
        id="descricao-periodo"
        name="descricao"
        label="Descrição"
        placeholder="Ex.: 2026-2"
        value={campos.descricao}
        onChange={(event) => setCampos({ ...campos, descricao: event.target.value })}
        error={erros.descricao}
        required
      />
      <div className="row">
        {camposData.map(({ nome, label }) => (
          <div className="col-12 col-md-6" key={nome}>
            <Input
              id={nome}
              name={nome}
              label={label}
              type="date"
              value={campos[nome]}
              onChange={(event) => setCampos({ ...campos, [nome]: event.target.value })}
              error={erros[nome]}
              required
            />
          </div>
        ))}
      </div>
    </FormularioCadastro>
  );
}
