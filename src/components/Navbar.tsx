import { Link, useNavigate } from 'react-router-dom';
import type { UsuarioDaSessao } from '../services/sessao';
import { encerrarSessao } from '../services/sessao';
import Button from './Button';

interface NavbarProps {
  usuario: UsuarioDaSessao;
}

export default function Navbar({ usuario }: NavbarProps) {
  const navigate = useNavigate();

  return (
    <header className="border-bottom bg-light">
      <nav className="container d-flex flex-wrap align-items-center justify-content-between gap-2 py-2" aria-label="Menu principal">
        <Link className="navbar-brand fw-semibold" to={'/' + usuario.perfil.toLowerCase()}>
          BancaTCC
        </Link>
        <div className="d-flex flex-wrap align-items-center gap-3">
          <span>{usuario.nome}</span>
          <Button variant="outline-secondary" size="sm" onClick={() => {
            encerrarSessao();
            navigate('/', { replace: true });
          }}>Sair</Button>
        </div>
      </nav>
    </header>
  );
}
