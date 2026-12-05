import { useState } from 'react';
import type { FormEvent } from 'react';
import FormularioCadastro from '../../components/FormularioCadastro';
import Input from '../../components/Input';
import Select from '../../components/Select';
import TextArea from '../../components/TextArea';
import type { PeriodoLetivo } from '../../models/PeriodoLetivo';
import type { Tcc } from '../../models/Tcc';

type DadosTcc = Pick<Tcc, 'titulo' | 'resumo' | 'palavras_chave' | 'orientadorId' | 'coorientadorId' | 'periodoId'>;

interface FormularioTccProps {
  docentes: { id: number; nome: string }[];
  periodos: PeriodoLetivo[];
  ocupado: boolean;
  erro: string;
  onSave: (dados: DadosTcc) => Promise<void>;
  onCancel: () => void;
}

export default function FormularioTcc({ docentes, periodos, ocupado, erro, onSave, onCancel }: FormularioTccProps) {
  const [titulo, setTitulo] = useState('');
  const [resumo, setResumo] = useState('');
  const [palavras, setPalavras] = useState('');
  const [orientador, setOrientador] = useState('');
  const [coorientador, setCoorientador] = useState('');
  const [periodo, setPeriodo] = useState('');
  const [validacao, setValidacao] = useState('');

  function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!titulo.trim() || !resumo.trim() || !palavras.trim() || !orientador || !periodo) {
      setValidacao('Preencha título, resumo, palavras-chave, orientador e período.');
      return;
    }
    if (orientador === coorientador) {
      setValidacao('Escolha professores diferentes para orientação e coorientação.');
      return;
    }
    setValidacao('');
    void onSave({
      titulo: titulo.trim(),
      resumo: resumo.trim(),
      palavras_chave: palavras.trim(),
      orientadorId: Number(orientador),
      coorientadorId: coorientador ? Number(coorientador) : undefined,
      periodoId: Number(periodo),
    });
  }

  const opcoes = docentes.map(({ id, nome }) => ({ value: id, label: nome }));

  return (
    <FormularioCadastro ocupado={ocupado} erro={validacao || erro} onSubmit={salvar} onCancel={onCancel}>
      <Input id="titulo-tcc" label="Título" value={titulo} onChange={(event) => setTitulo(event.target.value)} required />
      <TextArea id="resumo-tcc" label="Resumo" rows={4} value={resumo} onChange={(event) => setResumo(event.target.value)} required />
      <Input id="palavras-tcc" label="Palavras-chave" value={palavras} onChange={(event) => setPalavras(event.target.value)} required />
      <Select id="periodo-tcc" label="Período letivo" value={periodo} onChange={(event) => setPeriodo(event.target.value)}
        options={[{ value: '', label: 'Selecione o período' }, ...periodos.map((item) => ({ value: item.id, label: item.descricao }))]} required />
      <Select id="orientador-tcc" label="Orientador" value={orientador} onChange={(event) => setOrientador(event.target.value)}
        options={[{ value: '', label: 'Selecione o orientador' }, ...opcoes]} required />
      <Select id="coorientador-tcc" label="Coorientador (opcional)" value={coorientador} onChange={(event) => setCoorientador(event.target.value)}
        options={[{ value: '', label: 'Sem coorientador' }, ...opcoes]} />
    </FormularioCadastro>
  );
}
