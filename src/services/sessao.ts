import type { Usuario } from '../models/Usuario';

export type UsuarioDaSessao = Pick<Usuario, 'id' | 'nome' | 'perfil'>;
const chave = 'bancatcc.usuario';

export function guardarSessao(usuario: UsuarioDaSessao) {
  sessionStorage.setItem(chave, JSON.stringify(usuario));
}

export function usuarioDaSessao(): UsuarioDaSessao | null {
  const valor = sessionStorage.getItem(chave);
  if (!valor) return null;
  try {
    const usuario = JSON.parse(valor) as Partial<UsuarioDaSessao> | null;
    if (!usuario || typeof usuario.id !== 'number' || typeof usuario.nome !== 'string') return null;
    const perfil = usuario.perfil;
    if (perfil !== 'ALUNO' && perfil !== 'PROFESSOR' && perfil !== 'COORDENADOR') return null;
    return { id: usuario.id, nome: usuario.nome, perfil };
  } catch {
    return null;
  }
}

export function encerrarSessao() {
  sessionStorage.removeItem(chave);
}
