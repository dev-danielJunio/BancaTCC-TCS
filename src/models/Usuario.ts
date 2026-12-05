export type Perfil = 'ALUNO' | 'PROFESSOR' | 'COORDENADOR'

export interface Usuario {
  id: number
  nome: string
  email: string
  senha: string
  perfil: Perfil
  ativo: boolean
  criado_em?: string | null
}
