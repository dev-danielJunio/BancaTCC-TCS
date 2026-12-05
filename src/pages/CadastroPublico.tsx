import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import FormularioCadastro from '../components/FormularioCadastro';
import Input from '../components/Input';
import LayoutAcesso from '../components/LayoutAcesso';
import Select from '../components/Select';
import type { Curso } from '../models/Curso';
import { opcoesTitulacao } from '../models/Professor';
import { alunoService } from '../services/alunoService';
import { cursoService } from '../services/cursoService';
import { professorService } from '../services/professorService';
import { bancoSemUsuarios } from '../services/usuarioService';

interface CadastroPublicoProps {
  perfil: 'ALUNO' | 'PROFESSOR';
}

export default function CadastroPublico({ perfil }: CadastroPublicoProps) {
  const aluno = perfil === 'ALUNO';
  const navigate = useNavigate();
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [bloqueio, setBloqueio] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [externo, setExterno] = useState(false);

  useEffect(() => {
    let ativo = true;
    async function carregar() {
      try {
        if (await bancoSemUsuarios()) {
          if (ativo) setBloqueio('Crie a conta do coordenador no primeiro acesso.');
          return;
        }
        if (aluno) {
          const lista = await cursoService.listar();
          if (!ativo) return;
          setCursos(lista);
          if (lista.length === 0) setBloqueio('O coordenador precisa cadastrar um curso primeiro.');
        }
      } catch {
        if (ativo) setBloqueio('Não foi possível abrir o cadastro. Confira se a API está rodando.');
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    void carregar();
    return () => { ativo = false; };
  }, [aluno]);

  async function cadastrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (ocupado) return;
    const campos = new FormData(event.currentTarget);
    const conta = {
      nome: String(campos.get('nome') ?? ''),
      email: String(campos.get('email') ?? ''),
      senha: String(campos.get('senha') ?? ''),
    };
    setErro('');
    setOcupado(true);
    try {
      if (aluno) {
        await alunoService.cadastrar({
          ...conta, matricula: String(campos.get('matricula') ?? ''), cursoId: Number(campos.get('cursoId')),
        });
      } else {
        const titulacao = opcoesTitulacao.find((item) => item.value === campos.get('titulacao'))?.value;
        if (!titulacao) {
          setErro('Selecione a titulação.');
          return;
        }
        await professorService.cadastrarConta({
          ...conta, titulacao, externo,
          siape: String(campos.get('siape') ?? ''),
          area_atuacao: String(campos.get('area') ?? ''),
          instituicao_origem: String(campos.get('instituicao') ?? ''),
        });
      }
      navigate('/', { replace: true, state: { contaCriada: true } });
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível criar a conta.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <LayoutAcesso>
      <section className="card card-body acesso-form">
        <h1 className="h3 mb-3">Criar conta</h1>
        <nav className="d-flex gap-2 mb-4" aria-label="Perfil do cadastro">
          <Link className={'btn flex-fill ' + (aluno ? 'btn-primary' : 'btn-outline-primary')}
            aria-current={aluno ? 'page' : undefined} to="/cadastro/aluno">Aluno</Link>
          <Link className={'btn flex-fill ' + (!aluno ? 'btn-primary' : 'btn-outline-primary')}
            aria-current={!aluno ? 'page' : undefined} to="/cadastro/professor">Professor</Link>
        </nav>
        {carregando && <p role="status">Carregando cadastro…</p>}
        {bloqueio && <Alert variant="info">{bloqueio}</Alert>}
        {!carregando && !bloqueio ? (
          <FormularioCadastro ocupado={ocupado} erro={erro} onSubmit={cadastrar}
            onCancel={() => navigate('/')} textoSalvar="Criar conta">
            <Input id="cadastro-nome" name="nome" label="Nome" autoComplete="name" required />
            <Input id="cadastro-email" name="email" label="E-mail" type="email" autoComplete="email" required />
            <Input id="cadastro-senha" name="senha" label="Senha de teste" type="password" autoComplete="new-password" required />
            {aluno ? (
              <>
                <Input id="cadastro-matricula" name="matricula" label="Matrícula" required />
                <Select id="cadastro-curso" name="cursoId" label="Curso" defaultValue="" required
                  options={[{ value: '', label: 'Selecione um curso' }, ...cursos.map((curso) => ({
                    value: curso.id, label: curso.nome + ' (' + curso.codigo + ')',
                  }))]} />
              </>
            ) : (
              <>
                <Input id="cadastro-siape" name="siape" label="SIAPE" required />
                <Select id="cadastro-titulacao" name="titulacao" label="Titulação" defaultValue="" required
                  options={[{ value: '', label: 'Selecione a titulação' }, ...opcoesTitulacao]} />
                <Input id="cadastro-area" name="area" label="Área de atuação" required />
                <div className="form-check mb-3">
                  <input id="cadastro-externo" className="form-check-input" type="checkbox" checked={externo}
                    onChange={(event) => setExterno(event.target.checked)} />
                  <label htmlFor="cadastro-externo" className="form-check-label">Professor externo</label>
                </div>
                {externo && <Input id="cadastro-instituicao" name="instituicao" label="Instituição de origem" required />}
              </>
            )}
          </FormularioCadastro>
        ) : <Link to="/">Voltar ao login</Link>}
      </section>
    </LayoutAcesso>
  );
}
