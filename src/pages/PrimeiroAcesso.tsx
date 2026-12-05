import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from '../components/Alert'
import Button from '../components/Button'
import Input from '../components/Input'
import LayoutAcesso from '../components/LayoutAcesso'
import { guardarSessao } from '../services/sessao'
import { criarPrimeiroCoordenador } from '../services/usuarioService'

export default function PrimeiroAcesso() {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const navigate = useNavigate()

  async function cadastrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (enviando) return
    setErro('')
    setEnviando(true)

    try {
      const usuario = await criarPrimeiroCoordenador(nome, email, senha)
      guardarSessao(usuario)
      navigate('/coordenador', { replace: true })
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível criar a conta.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <LayoutAcesso>
      <form className="card card-body acesso-form" onSubmit={cadastrar}>
        <h1 className="h3">Primeiro acesso</h1>
        <p>O banco está vazio. Crie a primeira conta de coordenador para começar os cadastros.</p>
        {erro && <Alert>{erro}</Alert>}
        <fieldset disabled={enviando}>
          <Input id="nome-inicial" label="Nome" autoComplete="name" value={nome}
            onChange={(event) => setNome(event.target.value)} required />
          <Input id="email-inicial" label="E-mail" type="email" autoComplete="email" value={email}
            onChange={(event) => setEmail(event.target.value)} required />
          <Input id="senha-inicial" label="Senha de teste" type="password" autoComplete="new-password" value={senha}
            onChange={(event) => setSenha(event.target.value)} required />
          <div className="d-flex flex-wrap gap-2">
            <Button type="submit">{enviando ? 'Criando…' : 'Criar coordenador'}</Button>
            <Button variant="outline-secondary" onClick={() => window.location.reload()}>
              Atualizar
            </Button>
          </div>
        </fieldset>
      </form>
    </LayoutAcesso>
  )
}
