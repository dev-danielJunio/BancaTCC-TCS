import { Route, Routes } from 'react-router-dom'
import AgendaBancas from './pages/AgendaBancas'
import Alunos from './pages/Alunos'
import AreaPerfil from './pages/AreaPerfil'
import AvaliacaoBanca from './pages/AvaliacaoBanca'
import CadastroPublico from './pages/CadastroPublico'
import Cursos from './pages/Cursos'
import DetalhesBanca from './pages/DetalhesBanca'
import DisponibilidadeProfessor from './pages/DisponibilidadeProfessor'
import EnvioPdf from './pages/EnvioPdf'
import Login from './pages/Login'
import Orientandos from './pages/Orientandos'
import PainelAluno from './pages/PainelAluno'
import Periodos from './pages/Periodos'
import Professores from './pages/Professores'
import Salas from './pages/Salas'
import SolicitarBanca from './pages/SolicitarBanca'
import SelecionarTcc from './pages/aluno/SelecionarTcc'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/cadastro/aluno" element={<CadastroPublico key="aluno" perfil="ALUNO" />} />
      <Route path="/cadastro/professor" element={<CadastroPublico key="professor" perfil="PROFESSOR" />} />
      <Route element={<AreaPerfil perfil="ALUNO" />}>
        <Route path="/aluno" element={<PainelAluno />} />
        <Route path="/aluno/meu-tcc" element={<SelecionarTcc key="pdf" destino="arquivos" />} />
        <Route path="/aluno/solicitar-banca" element={<SelecionarTcc key="agendar" destino="banca" />} />
        <Route path="/aluno/tcc/:tccId/arquivos" element={<EnvioPdf />} />
        <Route path="/aluno/tcc/:tccId/banca" element={<SolicitarBanca />} />
      </Route>
      <Route element={<AreaPerfil perfil="PROFESSOR" />}>
        <Route path="/professor" element={<Orientandos />} />
        <Route path="/professor/bancas" element={<AvaliacaoBanca />} />
        <Route path="/professor/disponibilidade" element={<DisponibilidadeProfessor />} />
        <Route path="/professor/bancas/:bancaId" element={<DetalhesBanca />} />
      </Route>
      <Route element={<AreaPerfil perfil="COORDENADOR" />}>
        <Route path="/coordenador" element={
          <main className="container py-4">
            <h1>Coordenador</h1>
            <p>Use o menu para acompanhar a agenda ou gerenciar os cadastros.</p>
          </main>
        } />
        <Route path="/coordenador/agenda" element={<AgendaBancas />} />
        <Route path="/coordenador/salas" element={<Salas />} />
        <Route path="/coordenador/periodos" element={<Periodos />} />
        <Route path="/coordenador/professores" element={<Professores />} />
        <Route path="/coordenador/alunos" element={<Alunos />} />
        <Route path="/coordenador/cursos" element={<Cursos />} />
      </Route>
    </Routes>
  )
}
