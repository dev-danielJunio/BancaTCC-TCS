import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/Alert';
import Badge from '../../components/Badge';
import Card from '../../components/Card';
import InformacoesTcc from '../../components/InformacoesTcc';
import type { Banca } from '../../models/Banca';
import type { PeriodoLetivo } from '../../models/PeriodoLetivo';
import type { Tcc } from '../../models/Tcc';
import { alunoService } from '../../services/alunoService';
import { bancaService } from '../../services/bancaService';
import { periodoService } from '../../services/periodoService';
import { professorService } from '../../services/professorService';
import { usuarioDaSessao } from '../../services/sessao';
import { tccService } from '../../services/tccService';

export default function SelecionarTcc({ destino }: { destino: 'arquivos' | 'banca' }) {
  const usuarioId = usuarioDaSessao()?.id;
  const solicitacao = destino === 'banca';
  const [tccs, setTccs] = useState<Tcc[]>([]);
  const [bancas, setBancas] = useState<Banca[]>([]);
  const [docentes, setDocentes] = useState<{ id: number; nome: string }[]>([]);
  const [periodos, setPeriodos] = useState<PeriodoLetivo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!usuarioId) return;
    let ativo = true;
    async function carregar(id: number) {
      try {
        const aluno = await alunoService.buscarPelaConta(id);
        if (!aluno) throw new Error('A sua conta ainda não está vinculada a um cadastro de aluno.');
        const [lista, agenda, professores, listaPeriodos] = await Promise.all([
          tccService.listarDoAluno(aluno.id),
          solicitacao ? bancaService.listar() : Promise.resolve([]),
          professorService.listarComNome(),
          periodoService.listar(),
        ]);
        if (ativo) {
          setTccs(lista);
          setBancas(agenda);
          setDocentes(professores);
          setPeriodos(listaPeriodos);
        }
      } catch (falha) {
        if (ativo) setErro(falha instanceof Error ? falha.message : 'Não foi possível carregar seus TCCs.');
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    void carregar(usuarioId);
    return () => { ativo = false; };
  }, [usuarioId, solicitacao]);

  return (
    <main className="container py-4">
      <h1 className="mb-4">{solicitacao ? 'Solicitar banca' : 'Meu TCC / PDF'}</h1>
      {carregando && <p role="status">Carregando seus TCCs…</p>}
      {erro && <Alert>{erro}</Alert>}
      {!carregando && !erro && tccs.length === 0 && (
        <Alert variant="info">Você ainda não cadastrou um TCC. <Link to="/aluno">Ir para Início</Link></Alert>
      )}
      {tccs.map((tcc) => {
        const banca = bancas.find((item) => item.tccId === tcc.id && item.status !== 'CANCELADA');
        const podeSolicitar = tcc.status === 'APTO_BANCA' && !banca;
        const periodo = periodos.find((item) => item.id === tcc.periodoId);
        return (
          <Card key={tcc.id} title={tcc.titulo}>
            <p><Badge variant={tcc.status === 'APTO_BANCA' ? 'success' : 'primary'}>{tcc.status.replaceAll('_', ' ')}</Badge></p>
            <InformacoesTcc tcc={tcc} docentes={docentes} periodo={periodo} mostrarPrazosPdf={!solicitacao} />
            {!solicitacao || podeSolicitar ? (
              <Link className="btn btn-primary" to={'/aluno/tcc/' + tcc.id + '/' + destino}>
                {solicitacao ? 'Agendar banca' : 'PDF e versões'}
              </Link>
            ) : (
              <p className="text-body-secondary mb-0">
                {banca ? 'Este TCC já tem uma banca registrada.' : 'O TCC precisa estar apto para solicitar uma banca.'}
              </p>
            )}
          </Card>
        );
      })}
    </main>
  );
}
