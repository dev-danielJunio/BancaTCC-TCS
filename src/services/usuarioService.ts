import { request } from './api'
import type { Usuario } from '../models/Usuario'
import type { UsuarioDaSessao } from './sessao'

export type ContaProfessor = Pick<Usuario, 'id' | 'nome' | 'email'>

async function buscarPorEmail(email: string) {
  const filtro = new URLSearchParams({ email: email.trim() })
  const [usuario] = await request<Usuario[]>('/usuarios?' + filtro.toString())
  return usuario
}

export async function autenticar(email: string, senha: string): Promise<UsuarioDaSessao | null> {
  const usuario = await buscarPorEmail(email)
  if (!usuario?.ativo || usuario.senha !== senha) return null
  return { id: usuario.id, nome: usuario.nome, perfil: usuario.perfil }
}

export async function listarContasProfessor(): Promise<ContaProfessor[]> {
  const usuarios = await request<Usuario[]>('/usuarios?perfil=PROFESSOR')
  return usuarios.map(({ id, nome, email }) => ({ id, nome, email }))
}

export async function salvarContaProfessor(nome: string, email: string, senha: string, id?: number): Promise<ContaProfessor> {
  const existente = await buscarPorEmail(email)
  if (existente && existente.id !== id) throw new Error('Este e-mail já está cadastrado.')

  const dados: Partial<Usuario> = { nome, email }
  if (senha) dados.senha = senha
  if (id === undefined) {
    dados.perfil = 'PROFESSOR'
    dados.ativo = true
  }

  const usuario = await request<Usuario>(id === undefined ? '/usuarios' : '/usuarios/' + id, {
    method: id === undefined ? 'POST' : 'PATCH',
    body: JSON.stringify(dados),
  })
  return { id: usuario.id, nome: usuario.nome, email: usuario.email }
}

export async function bancoSemUsuarios() {
  const usuarios = await request<Usuario[]>('/usuarios?_limit=1')
  return usuarios.length === 0
}

export function criarPrimeiroCoordenador(nome: string, email: string, senha: string) {
  return request<UsuarioDaSessao>('/primeiro-acesso', {
    method: 'POST',
    body: JSON.stringify({ nome, email, senha }),
  })
}
