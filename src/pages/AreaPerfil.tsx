import { Navigate, Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import type { Perfil } from '../models/Usuario';
import { usuarioDaSessao } from '../services/sessao';

interface AreaPerfilProps {
  perfil: Perfil;
}

export default function AreaPerfil({ perfil }: AreaPerfilProps) {
  const usuario = usuarioDaSessao();
  if (!usuario) return <Navigate to="/" replace />;
  if (usuario.perfil !== perfil) return <Navigate to={'/' + usuario.perfil.toLowerCase()} replace />;

  return (
    <div className="painel">
      <Navbar usuario={usuario} />
      <div className="painel-conteudo"><Outlet /></div>
    </div>
  );
}
