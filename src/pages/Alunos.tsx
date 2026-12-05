import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import ConfirmarExclusao from '../components/ConfirmarExclusao';
import FormularioCadastro from '../components/FormularioCadastro';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Select from '../components/Select';
import Table from '../components/Table';
import type { AlunoComConta } from '../models/Aluno';
import type { Curso } from '../models/Curso';
import { alunoService } from '../services/alunoService';
import { cursoService } from '../services/cursoService';
import { salvarContaAluno } from '../services/usuarioService';
import ContaUsuario from './cadastros/ContaUsuario';

export default function Alunos() {
  const [alunos, setAlunos] = useState<AlunoComConta[]>([]);
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroLista, setErroLista] = useState('');
  const [formulario, setFormulario] = useState(false);
  const [alunoEditado, setAlunoEditado] = useState<AlunoComConta>();
  const [alunoSelecionado, setAlunoSelecionado] = useState<AlunoComConta>();
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    let ativo = true;
    async function carregar() {
      try {
        const [alunos, cursos] = await Promise.all([alunoService.listar(), cursoService.listar()]);
        if (!ativo) return;
        setAlunos(alunos);
        setCursos(cursos);
      } catch {
        if (ativo) setErroLista('Não foi possível carregar os alunos e cursos.');
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    void carregar();
    return () => { ativo = false; };
  }, []);

  function prepararExclusao(aluno: AlunoComConta) {
    setErro('');
    setAviso('');
    setAlunoSelecionado(aluno);
  }

  async function excluir() {
    if (!alunoSelecionado || ocupado) return;
    setErro('');
    setOcupado(true);
    try {
      await alunoService.excluir(alunoSelecionado.id);
      setAlunos((atuais) => atuais.filter((item) => item.id !== alunoSelecionado.id));
      setAlunoSelecionado(undefined);
      setAviso('Aluno excluído.');
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível excluir o aluno.');
    } finally {
      setOcupado(false);
    }
  }

  function abrir(aluno?: AlunoComConta) {
    setErro('');
    setAviso('');
    setAlunoEditado(aluno);
    setFormulario(true);
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formulario || ocupado) return;

    const campos = new FormData(event.currentTarget);
    const dados = { matricula: String(campos.get('matricula') ?? '').trim(), cursoId: Number(campos.get('cursoId')) };
    setErro('');
    setOcupado(true);
    try {
      if (alunoEditado) {
        const atualizado = await alunoService.atualizar(alunoEditado.id, dados);
        setAlunos((atuais) => atuais.map((item) => item.id === atualizado.id ? { ...item, ...atualizado } : item));
        setAviso('Aluno atualizado.');
      } else {
        const aluno = await alunoService.cadastrar({
          ...dados,
          nome: String(campos.get('nome') ?? '').trim(),
          email: String(campos.get('email') ?? ''),
          senha: String(campos.get('senha') ?? ''),
        });
        setAlunos((atuais) => [...atuais, aluno]);
        setAviso('Aluno cadastrado. O acesso já está disponível.');
      }
      setFormulario(false);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível salvar o cadastro.');
    } finally {
      setOcupado(false);
    }
  }

  const colunas = [
    { chave: 'nome', titulo: 'Nome', render: (aluno: AlunoComConta) => aluno.nome },
    { chave: 'email', titulo: 'E-mail', render: (aluno: AlunoComConta) => aluno.email },
    { chave: 'matricula', titulo: 'Matrícula', render: (aluno: AlunoComConta) => aluno.matricula },
    { chave: 'curso', titulo: 'Curso', render: (aluno: AlunoComConta) =>
      cursos.find((curso) => curso.id === aluno.cursoId)?.nome ?? 'Curso não encontrado' },
  ];
  const opcoesCurso = [
    { value: '', label: 'Selecione um curso' },
    ...cursos.map((curso) => ({ value: curso.id, label: curso.nome + ' (' + curso.codigo + ')' })),
  ];
  const indisponivel = carregando || Boolean(erroLista);
  const fechar = () => setFormulario(false);

  return (
    <main className="container py-4">
      <Link to="/coordenador">Voltar ao painel</Link>
      <header className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 mb-4">
        <h1 className="mb-0">Alunos</h1>
        <Button disabled={indisponivel || cursos.length === 0} onClick={() => abrir()}>Novo aluno</Button>
      </header>
      {erroLista && <Alert>{erroLista}</Alert>}
      {aviso && <Alert variant="success">{aviso}</Alert>}
      {carregando && <p role="status">Carregando alunos…</p>}
      {!indisponivel && (
        <>
          {cursos.length === 0 && (
            <Alert variant="info">
              Cadastre um curso para poder cadastrar alunos. <Link to="/coordenador/cursos">Ir para Cursos</Link>
            </Alert>
          )}
          <Table columns={colunas} data={alunos} emptyMessage="Nenhum aluno cadastrado."
            renderActions={(aluno) => (
              <div className="d-flex flex-wrap gap-2">
                {aluno.email !== '—' && (
                  <ContaUsuario perfil="aluno" conta={{ id: aluno.usuarioId, nome: aluno.nome, email: aluno.email }}
                    salvarConta={(nome, email, senha) => salvarContaAluno(nome, email, senha, aluno.usuarioId)}
                    onSaved={(conta) => setAlunos((atuais) => atuais.map((item) =>
                      item.usuarioId === conta.id ? { ...item, nome: conta.nome, email: conta.email } : item))} />
                )}
                <Button variant="outline-primary" size="sm" onClick={() => abrir(aluno)}>Editar</Button>
                <Button variant="danger" size="sm" onClick={() => prepararExclusao(aluno)}>Excluir</Button>
              </div>
            )} />
        </>
      )}

      <Modal show={formulario} title={alunoEditado ? 'Editar aluno' : 'Novo aluno'} onClose={fechar} closeDisabled={ocupado}>
        {formulario && (
          <FormularioCadastro ocupado={ocupado} erro={erro} onSubmit={salvar} onCancel={fechar}>
            {!alunoEditado && (
              <>
                <Input id="cadastro-nome" name="nome" label="Nome" required />
                <Input id="aluno-email" name="email" label="E-mail" type="email" autoComplete="email" required />
                <Input id="aluno-senha" name="senha" label="Senha de teste" type="password" autoComplete="new-password" required />
              </>
            )}
            <Input id="aluno-matricula" name="matricula" label="Matrícula" defaultValue={alunoEditado?.matricula} required />
            <Select id="aluno-curso" name="cursoId" label="Curso" options={opcoesCurso} defaultValue={alunoEditado?.cursoId ?? ''} required />
          </FormularioCadastro>
        )}
      </Modal>
      <ConfirmarExclusao show={Boolean(alunoSelecionado)} titulo="Excluir aluno" ocupado={ocupado} erro={erro}
        fechar={() => setAlunoSelecionado(undefined)} excluir={excluir}>
        <p>Deseja excluir o aluno <strong>{alunoSelecionado?.nome}</strong>?</p>
        <p>O acesso da conta vinculada também será removido.</p>
      </ConfirmarExclusao>
    </main>
  );
}
