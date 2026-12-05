import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Alert from '../components/Alert'
import Button from '../components/Button'
import Input from '../components/Input'
import LayoutAcesso from '../components/LayoutAcesso'
import { autenticar, bancoSemUsuarios } from '../services/usuarioService'
import { encerrarSessao, guardarSessao } from '../services/sessao'
import PrimeiroAcesso from './PrimeiroAcesso'

export default function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [semUsuarios, setSemUsuarios] = useState(false)
  const navigate = useNavigate()
  const { state } = useLocation()
  const contaCriada = (state as { contaCriada?: boolean } | null)?.contaCriada

  useEffect(() => {
    let ativo = true
    bancoSemUsuarios().then((vazio) => {
      if (ativo && vazio) {
        encerrarSessao()
        setSemUsuarios(true)
      }
    }, () => undefined)
    return () => { ativo = false }
  }, [])

  async function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErro('')
    setEnviando(true)

    try {
      const usuario = await autenticar(email, senha)
      if (!usuario) {
        if (await bancoSemUsuarios()) {
          encerrarSessao()
          setSemUsuarios(true)
          return
        }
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

  if (semUsuarios) return <PrimeiroAcesso />

  return (
    <LayoutAcesso>
      <form className="card card-body acesso-form" onSubmit={entrar}>
        <h1 className="h3 mb-1">Entrar no BancaTCC</h1>
        <p className="text-body-secondary mb-4">Acesse sua conta para continuar.</p>
        {contaCriada && !erro && <Alert variant="success">Conta criada. Entre com o e-mail e a senha cadastrados.</Alert>}
        {erro && <Alert>{erro}</Alert>}
        <Input id="email" label="E-mail" type="email" value={email}
          onChange={(event) => setEmail(event.target.value)} required />
        <Input id="senha" label="Senha" type="password" value={senha}
          onChange={(event) => setSenha(event.target.value)} required />
        <Button type="submit" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </Button>
        <p className="text-center mt-3 mb-0">Ainda precisa de uma conta? <Link to="/cadastro/aluno">Fazer cadastro</Link></p>
      </form>
    </LayoutAcesso>
  )
}
