import { useState } from 'react';
import type { FormEvent } from 'react';
import FormularioCadastro from '../../components/FormularioCadastro';
import Input from '../../components/Input';
import Select from '../../components/Select';
import type { Professor } from '../../models/Professor';
import type { ContaProfessor } from '../../services/usuarioService';
import type { FormularioCadastroProps } from '../cadastros/Cadastro';

const titulacoes = [
  { value: 'ESPECIALISTA', label: 'Especialista' },
  { value: 'MESTRE', label: 'Mestre' },
  { value: 'DOUTOR', label: 'Doutor' },
] as const;

interface FormularioProfessorProps extends FormularioCadastroProps<Professor> {
  contas: readonly ContaProfessor[];
}

type ErrosProfessor = Partial<Record<keyof Omit<Professor, 'id' | 'externo'>, string>>;

export default function FormularioProfessor({
  registro, registros, contas, ocupado, erro, onSave, onCancel,
}: FormularioProfessorProps) {
  const [campos, setCampos] = useState({
    usuarioId: String(registro?.usuarioId ?? ''),
    siape: registro?.siape ?? '',
    titulacao: String(registro?.titulacao ?? ''),
    area_atuacao: registro?.area_atuacao ?? '',
    externo: registro?.externo ?? false,
    instituicao_origem: registro?.instituicao_origem ?? '',
  });
  const [erros, setErros] = useState<ErrosProfessor>({});

  const outros = registros.filter((professor) => professor.id !== registro?.id);
  const contasDisponiveis = contas.filter((conta) =>
    !outros.some((professor) => professor.usuarioId === conta.id));

  function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const conta = contasDisponiveis.find(({ id }) => String(id) === campos.usuarioId);
    const titulacao = titulacoes.find(({ value }) => value === campos.titulacao)?.value;
    const siape = campos.siape.trim();
    const area_atuacao = campos.area_atuacao.trim();
    const instituicao_origem = campos.instituicao_origem.trim();
    const novosErros: ErrosProfessor = {};

    if (!conta) novosErros.usuarioId = 'Selecione uma conta de professor disponível.';
    if (!siape) novosErros.siape = 'Informe o SIAPE.';
    else if (outros.some((professor) => professor.siape === siape)) {
      novosErros.siape = 'Este SIAPE já está cadastrado.';
    }
    if (!titulacao) novosErros.titulacao = 'Selecione a titulação.';
    if (!area_atuacao) novosErros.area_atuacao = 'Informe a área de atuação.';
    if (campos.externo && !instituicao_origem) {
      novosErros.instituicao_origem = 'Informe a instituição do membro externo.';
    }

    setErros(novosErros);
    if (!conta || !titulacao || Object.keys(novosErros).length > 0) return;

    void onSave({
      usuarioId: conta.id,
      siape,
      titulacao,
      area_atuacao,
      externo: campos.externo,
      instituicao_origem,
    });
  }

  return (
    <FormularioCadastro ocupado={ocupado} erro={erro} onSubmit={salvar} onCancel={onCancel}>
      <Select
        id="usuario-professor"
        name="usuarioId"
        label="Conta de professor"
        value={campos.usuarioId}
        onChange={(event) => setCampos({ ...campos, usuarioId: event.target.value })}
        options={[
          { value: '', label: 'Selecione uma conta' },
          ...contasDisponiveis.map(({ id, nome, email }) => ({ value: id, label: `${nome} (${email})` })),
        ]}
        error={erros.usuarioId}
        aria-describedby={contasDisponiveis.length === 0 ? 'sem-conta-professor' : undefined}
        required
      />
      {contasDisponiveis.length === 0 && (
        <p id="sem-conta-professor" className="small text-body-secondary">
          Use Nova conta de professor para cadastrar outro acesso.
        </p>
      )}
      <div className="row">
        <div className="col-12 col-md-6">
          <Input
            id="siape-professor"
            name="siape"
            label="SIAPE"
            value={campos.siape}
            onChange={(event) => setCampos({ ...campos, siape: event.target.value })}
            error={erros.siape}
            required
          />
        </div>
        <div className="col-12 col-md-6">
          <Select
            id="titulacao-professor"
            name="titulacao"
            label="Titulação"
            value={campos.titulacao}
            onChange={(event) => setCampos({ ...campos, titulacao: event.target.value })}
            options={[{ value: '', label: 'Selecione a titulação' }, ...titulacoes]}
            error={erros.titulacao}
            required
          />
        </div>
      </div>
      <Input
        id="area-professor"
        name="area_atuacao"
        label="Área de atuação"
        value={campos.area_atuacao}
        onChange={(event) => setCampos({ ...campos, area_atuacao: event.target.value })}
        error={erros.area_atuacao}
        required
      />
      <div className="form-check mb-3">
        <input
          id="externo-professor"
          name="externo"
          type="checkbox"
          className="form-check-input"
          checked={campos.externo}
          onChange={(event) => setCampos({ ...campos, externo: event.target.checked })}
        />
        <label htmlFor="externo-professor" className="form-check-label">Membro externo</label>
      </div>
      <Input
        id="instituicao-professor"
        name="instituicao_origem"
        label="Instituição de origem"
        value={campos.instituicao_origem}
        onChange={(event) => setCampos({ ...campos, instituicao_origem: event.target.value })}
        error={erros.instituicao_origem}
        required={campos.externo}
      />
    </FormularioCadastro>
  );
}
