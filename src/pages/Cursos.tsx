import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import ConfirmarExclusao from '../components/ConfirmarExclusao';
import FormularioCadastro from '../components/FormularioCadastro';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Table from '../components/Table';
import type { Curso } from '../models/Curso';
import { cursoService } from '../services/cursoService';
import { usuarioDaSessao } from '../services/sessao';

const colunas = [
  { chave: 'nome', titulo: 'Nome', render: (curso: Curso) => curso.nome },
  { chave: 'codigo', titulo: 'Código', render: (curso: Curso) => curso.codigo },
];

export default function Cursos() {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroLista, setErroLista] = useState('');
  const [formulario, setFormulario] = useState(false);
  const [cursoEditado, setCursoEditado] = useState<Curso>();
  const [cursoSelecionado, setCursoSelecionado] = useState<Curso>();
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    let ativo = true;
    cursoService.listar()
      .then((lista) => { if (ativo) setCursos(lista); })
      .catch(() => { if (ativo) setErroLista('Não foi possível carregar os cursos.'); })
      .finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, []);

  function prepararExclusao(curso: Curso) {
    setErro('');
    setAviso('');
    setCursoSelecionado(curso);
  }

  async function excluir() {
    if (!cursoSelecionado || ocupado) return;
    setErro('');
    setOcupado(true);
    try {
      await cursoService.excluir(cursoSelecionado.id);
      setCursos((atuais) => atuais.filter((item) => item.id !== cursoSelecionado.id));
      setCursoSelecionado(undefined);
      setAviso('Curso excluído.');
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível excluir o curso.');
    } finally {
      setOcupado(false);
    }
  }

  function abrir(curso?: Curso) {
    setErro('');
    setAviso('');
    setCursoEditado(curso);
    setFormulario(true);
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formulario || ocupado) return;

    const campos = new FormData(event.currentTarget);
    const nome = String(campos.get('nome') ?? '').trim();
    const codigo = String(campos.get('codigo') ?? '').trim();
    if (!nome || !codigo) {
      setErro('Informe o nome e o código do curso.');
      return;
    }
    const coordenador = usuarioDaSessao();
    if (!coordenador) {
      setErro('Entre novamente para cadastrar o curso.');
      return;
    }

    setErro('');
    setOcupado(true);
    try {
      const curso = cursoEditado
        ? await cursoService.atualizar(cursoEditado.id, { nome, codigo })
        : await cursoService.criar({ nome, codigo, coordenadorId: coordenador.id });
      setCursos((atuais) => cursoEditado
        ? atuais.map((item) => item.id === curso.id ? curso : item)
        : [...atuais, curso]);
      setAviso(cursoEditado ? 'Curso atualizado.' : 'Curso cadastrado.');
      setFormulario(false);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível salvar o curso.');
    } finally {
      setOcupado(false);
    }
  }

  const indisponivel = carregando || Boolean(erroLista);
  const fechar = () => setFormulario(false);

  return (
    <main className="container py-4">
      <Link to="/coordenador">Voltar ao painel</Link>
      <header className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 mb-4">
        <h1 className="mb-0">Cursos</h1>
        <Button disabled={indisponivel} onClick={() => abrir()}>Novo curso</Button>
      </header>
      {erroLista && <Alert>{erroLista}</Alert>}
      {aviso && <Alert variant="success">{aviso}</Alert>}
      {carregando && <p role="status">Carregando cursos…</p>}
      {!indisponivel && <Table columns={colunas} data={cursos} emptyMessage="Nenhum curso cadastrado."
            renderActions={(curso) => (
              <div className="d-flex flex-wrap gap-2">
                <Button variant="outline-primary" size="sm" onClick={() => abrir(curso)}>Editar</Button>
                <Button variant="danger" size="sm" onClick={() => prepararExclusao(curso)}>Excluir</Button>
              </div>
            )} />}

      <Modal show={formulario} title={cursoEditado ? 'Editar curso' : 'Novo curso'} onClose={fechar} closeDisabled={ocupado}>
        {formulario && (
          <FormularioCadastro ocupado={ocupado} erro={erro} onSubmit={salvar} onCancel={fechar}>
            <Input id="curso-nome" name="nome" label="Nome" defaultValue={cursoEditado?.nome} required />
            <Input id="curso-codigo" name="codigo" label="Código" defaultValue={cursoEditado?.codigo} required />
          </FormularioCadastro>
        )}
      </Modal>
      <ConfirmarExclusao show={Boolean(cursoSelecionado)} titulo="Excluir curso" ocupado={ocupado} erro={erro}
        fechar={() => setCursoSelecionado(undefined)} excluir={excluir}>
        <p>Deseja excluir o curso <strong>{cursoSelecionado?.nome}</strong>?</p>
      </ConfirmarExclusao>
    </main>
  );
}
