import { salvarContaProfessor } from '../../services/usuarioService';
import type { ContaProfessor } from '../../services/usuarioService';
import ContaUsuario from '../cadastros/ContaUsuario';

interface ContaProfessorProps {
  conta?: ContaProfessor;
  onSaved: (conta: ContaProfessor) => void;
}

export default function NovaContaProfessor(props: ContaProfessorProps) {
  return <ContaUsuario perfil="professor" salvarConta={salvarContaProfessor} {...props} />;
}
