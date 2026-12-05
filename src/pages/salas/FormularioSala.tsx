import { useState } from 'react';
import type { FormEvent } from 'react';
import FormularioCadastro from '../../components/FormularioCadastro';
import Input from '../../components/Input';
import type { NovaSala, Sala } from '../../models/Sala';

interface FormularioSalaProps {
  sala?: Sala;
  ocupado: boolean;
  erro: string;
  onSave: (dados: NovaSala) => Promise<void>;
  onCancel: () => void;
}

type ErrosSala = Partial<Record<'nome' | 'bloco' | 'capacidade', string>>;

export default function FormularioSala({ sala, ocupado, erro, onSave, onCancel }: FormularioSalaProps) {
  const [campos, setCampos] = useState({
    nome: sala?.nome ?? '',
    bloco: sala?.bloco ?? '',
    capacidade: sala ? String(sala.capacidade) : '',
    possui_projetor: sala?.possui_projetor ?? false,
  });
  const [erros, setErros] = useState<ErrosSala>({});

  function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nome = campos.nome.trim();
    const bloco = campos.bloco.trim();
    const capacidade = Number(campos.capacidade);
    const novosErros: ErrosSala = {};

    if (!nome) novosErros.nome = 'Informe o nome da sala.';
    if (!bloco) novosErros.bloco = 'Informe o bloco.';
    if (!Number.isSafeInteger(capacidade) || capacidade < 1) {
      novosErros.capacidade = 'Informe uma capacidade inteira maior que zero.';
    }

    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    void onSave({ nome, bloco, capacidade, possui_projetor: campos.possui_projetor });
  }

  return (
    <FormularioCadastro ocupado={ocupado} erro={erro} onSubmit={salvar} onCancel={onCancel}>
      <Input
        id="nome-sala"
        name="nome"
        label="Nome"
        value={campos.nome}
        onChange={(event) => setCampos({ ...campos, nome: event.target.value })}
        error={erros.nome}
        required
      />
      <Input
        id="bloco-sala"
        name="bloco"
        label="Bloco"
        value={campos.bloco}
        onChange={(event) => setCampos({ ...campos, bloco: event.target.value })}
        error={erros.bloco}
        required
      />
      <Input
        id="capacidade-sala"
        name="capacidade"
        type="number"
        min={1}
        step={1}
        label="Capacidade"
        value={campos.capacidade}
        onChange={(event) => setCampos({ ...campos, capacidade: event.target.value })}
        error={erros.capacidade}
        required
      />
      <div className="form-check mb-4">
        <input
          id="projetor-sala"
          name="possui_projetor"
          type="checkbox"
          className="form-check-input"
          checked={campos.possui_projetor}
          onChange={(event) => setCampos({ ...campos, possui_projetor: event.target.checked })}
        />
        <label htmlFor="projetor-sala" className="form-check-label">Possui projetor</label>
      </div>
    </FormularioCadastro>
  );
}
