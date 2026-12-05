import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from '../components/Alert'
import Button from '../components/Button'
import Input from '../components/Input'
import { autenticar } from '../services/usuarioService'
import { guardarSessao } from '../services/sessao'

export default function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const navigate = useNavigate()

  async function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErro('')
    setEnviando(true)

    try {
      const usuario = await autenticar(email, senha)
      if (!usuario) {
        setErro('E-mail ou senha inválidos.')
        return
      }

      guardarSessao(usuario)
      navigate(`/${usuario.perfil.toLowerCase()}`)
    } catch {
      setErro('Não foi possível consultar a API. Confira se ela está rodando.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="container py-5">
      <form className="card card-body mx-auto" style={{ maxWidth: 420 }} onSubmit={entrar}>
        <h1 className="h3 mb-4">Entrar no BancaTCC</h1>
        {erro && <Alert>{erro}</Alert>}
        <Input id="email" label="E-mail" type="email" value={email}
          onChange={(event) => setEmail(event.target.value)} required />
        <Input id="senha" label="Senha" type="password" value={senha}
          onChange={(event) => setSenha(event.target.value)} required />
        <Button type="submit" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>
    </main>
  )
}
