import { Link, matchPath, NavLink, useLocation, useNavigate } from 'react-router-dom';
import type { UsuarioDaSessao } from '../services/sessao';
import type { Perfil } from '../models/Usuario';
import { encerrarSessao } from '../services/sessao';
import Button from './Button';

const menus: Record<Perfil, { nome: string; caminho: string; fim?: boolean; detalhe?: string }[]> = {
  ALUNO: [
    { nome: 'Início', caminho: '/aluno', fim: true },
    { nome: 'Meu TCC / PDF', caminho: '/aluno/meu-tcc', detalhe: '/aluno/tcc/:tccId/arquivos' },
    { nome: 'Solicitar banca', caminho: '/aluno/solicitar-banca', detalhe: '/aluno/tcc/:tccId/banca' },
  ],
  PROFESSOR: [
    { nome: 'Orientandos', caminho: '/professor', fim: true },
    { nome: 'Minhas bancas', caminho: '/professor/bancas' },
    { nome: 'Disponibilidade', caminho: '/professor/disponibilidade' },
  ],
  COORDENADOR: [
    { nome: 'Início', caminho: '/coordenador', fim: true },
    { nome: 'Agenda de bancas', caminho: '/coordenador/agenda' },
    { nome: 'Salas', caminho: '/coordenador/salas' },
    { nome: 'Períodos letivos', caminho: '/coordenador/periodos' },
    { nome: 'Professores', caminho: '/coordenador/professores' },
    { nome: 'Cursos', caminho: '/coordenador/cursos' },
    { nome: 'Alunos', caminho: '/coordenador/alunos' },
  ],
};

const perfis: Record<Perfil, string> = {
  ALUNO: 'Aluno',
  PROFESSOR: 'Professor',
  COORDENADOR: 'Coordenador',
};

export default function Navbar({ usuario }: { usuario: UsuarioDaSessao }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const inicio = '/' + usuario.perfil.toLowerCase();
  const iniciais = usuario.nome.trim().split(/\s+/).slice(0, 2).map((parte) => parte[0]).join('').toUpperCase();

  return (
    <>
      <aside className="painel-lateral">
        <NavLink className="painel-marca" to={inicio} end>
          <span aria-hidden="true" className="painel-sigla">BT</span>
          BancaTCC
        </NavLink>
        <nav className="painel-menu" aria-label="Menu principal">
          {menus[usuario.perfil].map(({ nome, caminho, fim, detalhe }) => {
            if (detalhe && matchPath(detalhe, pathname)) {
              return <Link className="painel-link active" key={caminho} to={caminho} aria-current="page">{nome}</Link>;
            }
            return <NavLink className="painel-link" key={caminho} to={caminho} end={fim}>{nome}</NavLink>;
          })}
        </nav>
      </aside>
      <header className="painel-cabecalho">
        <p className="mb-0 text-body-secondary small">Área do {perfis[usuario.perfil].toLowerCase()}</p>
        <div className="painel-conta">
          <div className="painel-nome"><strong>{usuario.nome}</strong><small>{perfis[usuario.perfil]}</small></div>
          <span className="painel-avatar" aria-hidden="true">{iniciais}</span>
          <Button variant="outline-secondary" size="sm" onClick={() => {
            encerrarSessao();
            navigate('/', { replace: true });
          }}>Sair</Button>
        </div>
      </header>
    </>
  );
}
