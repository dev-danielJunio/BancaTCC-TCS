import { useState } from 'react';
import type { FormEvent } from 'react';
import Alert from '../../components/Alert';
import Button from '../../components/Button';
import FormularioCadastro from '../../components/FormularioCadastro';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import type { ContaUsuario as DadosConta } from '../../services/usuarioService';

interface ContaUsuarioProps {
  perfil: 'professor' | 'aluno';
  conta?: DadosConta;
  salvarConta: (nome: string, email: string, senha: string, id?: number) => Promise<DadosConta>;
  onSaved: (conta: DadosConta) => void;
}

export default function ContaUsuario({ perfil, conta, salvarConta, onSaved }: ContaUsuarioProps) {
  const [aberto, setAberto] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const titulo = conta ? 'Editar conta de ' + perfil : 'Nova conta de ' + perfil;

  function abrir() {
    setNome(conta?.nome ?? '');
    setEmail(conta?.email ?? '');
    setSenha('');
    setErro('');
    setAviso(false);
    setAberto(true);
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (ocupado) return;
    if (!nome.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || (!conta && !senha.trim())) {
      setErro(conta ? 'Informe nome e e-mail válido.' : 'Informe nome, e-mail válido e senha.');
      return;
    }
    setOcupado(true);
    setErro('');
    try {
      const salva = await salvarConta(nome.trim(), email.trim().toLowerCase(), senha, conta?.id);
      onSaved(salva);
      setAviso(true);
      setAberto(false);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível salvar a conta.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <>
      {aviso && <span role="status" className="text-success align-self-center">
        {conta ? 'Conta atualizada.' : 'Conta disponível no cadastro.'}
      </span>}
      <Button variant="outline-primary" size={conta ? 'sm' : undefined} onClick={abrir}>
        {conta ? 'Editar conta' : titulo}
      </Button>
      <Modal show={aberto} title={titulo} onClose={() => setAberto(false)} closeDisabled={ocupado}>
        {aberto && <FormularioCadastro ocupado={ocupado} erro={erro} onSubmit={salvar} onCancel={() => setAberto(false)}>
          <Input id="nome-conta" label="Nome" autoComplete="name" value={nome} onChange={(event) => setNome(event.target.value)} />
          <Input id="email-conta" label="E-mail" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <Input id="senha-conta" label={conta ? 'Nova senha de teste (opcional)' : 'Senha de teste'}
            type="password" autoComplete="new-password" value={senha} onChange={(event) => setSenha(event.target.value)} />
          <Alert variant="info">Use uma senha fictícia para esta atividade.</Alert>
        </FormularioCadastro>}
      </Modal>
    </>
  );
}
