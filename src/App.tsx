import { Link, Route, Routes } from 'react-router-dom'
import AgendaBancas from './pages/AgendaBancas'
import AreaPerfil from './pages/AreaPerfil'
import AvaliacaoBanca from './pages/AvaliacaoBanca'
import EnvioPdf from './pages/EnvioPdf'
import Login from './pages/Login'
import Orientandos from './pages/Orientandos'
import PainelAluno from './pages/PainelAluno'
import Periodos from './pages/Periodos'
import Professores from './pages/Professores'
import Salas from './pages/Salas'
import SolicitarBanca from './pages/SolicitarBanca'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route element={<AreaPerfil perfil="ALUNO" />}>
        <Route path="/aluno" element={<PainelAluno />} />
        <Route path="/aluno/tcc/:tccId/arquivos" element={<EnvioPdf />} />
        <Route path="/aluno/tcc/:tccId/banca" element={<SolicitarBanca />} />
      </Route>
      <Route element={<AreaPerfil perfil="PROFESSOR" />}>
        <Route path="/professor" element={<Orientandos />} />
        <Route path="/professor/bancas" element={<AvaliacaoBanca />} />
      </Route>
      <Route element={<AreaPerfil perfil="COORDENADOR" />}>
        <Route
          path="/coordenador"
          element={
            <main className="container py-4">
              <h1 className="mb-3">Coordenador</h1>
              <div className="d-flex flex-wrap gap-2">
                <Link className="btn btn-primary" to="/coordenador/agenda">Agenda de bancas</Link>
                <Link className="btn btn-outline-primary" to="/coordenador/salas">Salas</Link>
                <Link className="btn btn-outline-primary" to="/coordenador/periodos">Períodos letivos</Link>
                <Link className="btn btn-outline-primary" to="/coordenador/professores">Professores</Link>
              </div>
            </main>
          }
        />
        <Route path="/coordenador/agenda" element={<AgendaBancas />} />
        <Route path="/coordenador/salas" element={<Salas />} />
        <Route path="/coordenador/periodos" element={<Periodos />} />
        <Route path="/coordenador/professores" element={<Professores />} />
      </Route>
    </Routes>
  )
}
