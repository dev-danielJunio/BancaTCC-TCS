import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Modal from '../components/Modal';
import LocalDaBanca from '../components/LocalDaBanca';
import { mostrarNota } from '../models/Avaliacao';
import type { Sala } from '../models/Sala';
import { salaService } from '../services/salaService';
import type { Aluno } from '../models/Aluno';
import type { Banca } from '../models/Banca';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';
import type { Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { bancaService } from '../services/bancaService';
import { periodoService } from '../services/periodoService';
import { professorService } from '../services/professorService';
import { usuarioDaSessao } from '../services/sessao';
import { tccService } from '../services/tccService';
import FormularioTcc from './aluno/FormularioTcc';

type DadosTcc = Pick<Tcc, 'titulo' | 'resumo' | 'palavras_chave' | 'orientadorId' | 'coorientadorId' | 'periodoId'>;

export default function PainelAluno() {
  const usuarioId = usuarioDaSessao()?.id;
  const [aluno, setAluno] = useState<Aluno>();
  const [tccs, setTccs] = useState<Tcc[]>([]);
  const [bancas, setBancas] = useState<Banca[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const [docentes, setDocentes] = useState<{ id: number; nome: string }[]>([]);
  const [periodos, setPeriodos] = useState<PeriodoLetivo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const [aberto, setAberto] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erroFormulario, setErroFormulario] = useState('');

  useEffect(() => {
    if (!usuarioId) return;
    let ativo = true;
    async function carregar(id: number) {
      try {
        const cadastro = await alunoService.buscarPelaConta(id);
        if (!ativo) return;
        if (!cadastro) {
          setErro('A sua conta ainda não está vinculada a um cadastro de aluno.');
          return;
        }
        const [trabalhos, agenda, professores, listaPeriodos, listaSalas] = await Promise.all([
          tccService.listarDoAluno(cadastro.id),
          bancaService.listar(),
          professorService.listarComNome(),
          periodoService.listar(),
          salaService.listar(),
        ]);
        if (!ativo) return;
        setAluno(cadastro);
        setTccs(trabalhos);
        setBancas(agenda);
        setDocentes(professores);
        setPeriodos(listaPeriodos);
        setSalas(listaSalas);
      } catch {
        if (ativo) setErro('Não foi possível carregar seus TCCs.');
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    void carregar(usuarioId);
    return () => { ativo = false; };
  }, [usuarioId]);

  async function salvar(dados: DadosTcc) {
    if (!aluno || ocupado) return;
    setOcupado(true);
    setErroFormulario('');
    try {
      const tcc = await tccService.criar({
        ...dados, alunoId: aluno.id, status: 'EM_ANDAMENTO', criado_em: new Date().toISOString(),
      });
      setTccs((atuais) => [...atuais, tcc]);
      setAviso('TCC cadastrado.');
      setAberto(false);
    } catch {
      setErroFormulario('Não foi possível cadastrar o TCC. Tente novamente.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <main className="container py-4">
      <header className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="mb-0">Meus TCCs</h1>
        <Button disabled={!aluno || docentes.length === 0 || periodos.length === 0} onClick={() => {
          setErroFormulario('');
          setAberto(true);
        }}>Novo TCC</Button>
      </header>
      {erro && <Alert>{erro}</Alert>}
      {aviso && <Alert variant="success">{aviso}</Alert>}
      {carregando && <p role="status">Carregando TCCs…</p>}
      {aluno && (docentes.length === 0 || periodos.length === 0) && (
        <Alert variant="info">O coordenador precisa cadastrar pelo menos um professor e um período letivo.</Alert>
      )}
      {aluno && tccs.length === 0 && <p>Nenhum TCC cadastrado.</p>}
      {tccs.map((tcc) => {
        const banca = bancas.find((item) => item.tccId === tcc.id && item.status !== 'CANCELADA');
        const orientador = docentes.find((item) => item.id === tcc.orientadorId);
        return (
          <Card key={tcc.id} title={tcc.titulo}>
            <p className="mb-2">{tcc.resumo}</p>
            <p>Palavras-chave: {tcc.palavras_chave}</p>
            <p>Orientação: {orientador?.nome ?? 'Professor ' + tcc.orientadorId}</p>
            {tcc.coorientadorId && (
              <p>Coorientação: {docentes.find((item) => item.id === tcc.coorientadorId)?.nome ?? tcc.coorientadorId}</p>
            )}
            <p><Badge>{tcc.status.replaceAll('_', ' ')}</Badge></p>
            {banca && (
              <p>
                Banca: {banca.status.toLowerCase()} em {new Date(banca.dataHoraInicio).toLocaleString('pt-BR')}
                {banca.resultado && <> · Resultado: {banca.resultado.replaceAll('_', ' ')} · Nota {banca.notaFinal !== undefined && mostrarNota(banca.notaFinal)}</>}
              </p>
            )}
            {banca && <LocalDaBanca banca={banca} salas={salas} />}
            <div className="d-flex flex-wrap gap-2">
              <Link className="btn btn-outline-primary" to={'/aluno/tcc/' + tcc.id + '/arquivos'}>PDF e versões</Link>
              {tcc.status === 'APTO_BANCA' && !banca && (
                <Link className="btn btn-primary" to={'/aluno/tcc/' + tcc.id + '/banca'}>Solicitar banca</Link>
              )}
            </div>
          </Card>
        );
      })}
      <Modal show={aberto} title="Novo TCC" onClose={() => setAberto(false)} closeDisabled={ocupado}>
        {aberto && <FormularioTcc docentes={docentes} periodos={periodos} ocupado={ocupado} erro={erroFormulario}
          onSave={salvar} onCancel={() => setAberto(false)} />}
      </Modal>
    </main>
  );
}
