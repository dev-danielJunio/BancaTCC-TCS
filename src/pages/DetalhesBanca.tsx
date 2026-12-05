import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Card from '../components/Card';
import LocalDaBanca from '../components/LocalDaBanca';
import Table from '../components/Table';
import type { Avaliacao } from '../models/Avaliacao';
import { mostrarNota } from '../models/Avaliacao';
import type { Banca, ModalidadeBanca } from '../models/Banca';
import type { MembroBanca, PapelBanca } from '../models/MembroBanca';
import type { Sala } from '../models/Sala';
import { avaliacaoService } from '../services/avaliacaoService';
import { bancaService } from '../services/bancaService';
import { membroService } from '../services/membroService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { usuarioDaSessao } from '../services/sessao';
import { tccService } from '../services/tccService';

interface LinhaMembro extends MembroBanca {
  nome: string;
  avaliou: boolean;
}

interface DadosBanca {
  banca: Banca;
  titulo: string;
  orientador?: string;
  membros: LinhaMembro[];
  salas: Sala[];
  participo: boolean;
  minhaAvaliacao?: Avaliacao;
}

const modalidades: Record<ModalidadeBanca, string> = {
  PRESENCIAL: 'Presencial',
  REMOTA: 'Remota',
  HIBRIDA: 'Híbrida',
};

const papeis: Record<PapelBanca, string> = {
  PRESIDENTE: 'Presidente',
  AVALIADOR: 'Avaliador',
  SUPLENTE: 'Suplente',
};

const colunas = [
  { chave: 'nome', titulo: 'Professor', render: (membro: LinhaMembro) => membro.nome },
  { chave: 'papel', titulo: 'Papel na banca', render: (membro: LinhaMembro) => papeis[membro.papel] },
  { chave: 'avaliacao', titulo: 'Avaliação', render: (membro: LinhaMembro) =>
    <Badge variant={membro.avaliou ? 'success' : 'secondary'}>{membro.avaliou ? 'Registrada' : 'Pendente'}</Badge> },
];

function CartaoAvaliacao({ avaliacao, participo }: { avaliacao?: Avaliacao; participo: boolean }) {
  if (!participo) return null;

  return (
    <Card title="Sua avaliação">
      {avaliacao ? (
        <>
          <p><strong>Nota</strong> {mostrarNota(avaliacao.nota)}</p>
          <h3 className="h6">Parecer</h3>
          <p style={{ whiteSpace: 'pre-wrap' }}>{avaliacao.parecer}</p>
          {avaliacao.exige_correcoes && <p>Correções solicitadas</p>}
          <small className="text-body-secondary">
            Registrada em {new Date(avaliacao.registrada_em).toLocaleString('pt-BR')}
          </small>
        </>
      ) : <p className="mb-0">Avaliação pendente.</p>}
    </Card>
  );
}

export default function DetalhesBanca() {
  const bancaId = Number(useParams().bancaId) || 0;
  const origem = (useLocation().state as { origem?: string } | null)?.origem;
  const usuarioId = usuarioDaSessao()?.id;
  const [pagina, setPagina] = useState<{ id: number; dados?: DadosBanca; erro?: string }>();
  const atual = pagina?.id === bancaId ? pagina : undefined;
  const dados = atual?.dados;

  useEffect(() => {
    if (!usuarioId) return;
    let ativo = true;

    async function carregar(id: number) {
      try {
        if (!Number.isSafeInteger(bancaId) || bancaId < 1) throw new Error('Banca não encontrada.');
        const [professor, banca] = await Promise.all([
          professorService.buscarPelaConta(id), bancaService.buscarPorId(bancaId),
        ]);
        if (!professor) throw new Error('Sua conta precisa estar vinculada a um professor.');
        const [tcc, membros] = await Promise.all([
          tccService.buscarPorId(banca.tccId), membroService.listarDaBanca(banca.id),
        ]);
        const minhaParticipacao = membros.find((item) => item.professorId === professor.id);
        const orienta = tcc.orientadorId === professor.id || tcc.coorientadorId === professor.id;
        if (!minhaParticipacao && !orienta) {
          throw new Error('Os detalhes estão disponíveis para os professores da banca e da orientação.');
        }

        const [professores, salas, avaliacoes] = await Promise.all([
          professorService.listarComNome(), salaService.listar(),
          avaliacaoService.listarDosMembros(membros.map((item) => item.id)),
        ]);
        if (!ativo) return;
        const dadosDaBanca = {
          banca, titulo: tcc.titulo, salas, participo: Boolean(minhaParticipacao),
          orientador: professores.find((item) => item.id === tcc.orientadorId)?.nome,
          membros: membros.map((item) => ({
            ...item,
            nome: professores.find((professor) => professor.id === item.professorId)?.nome ?? 'Professor ' + item.professorId,
            avaliou: avaliacoes.some((avaliacao) => avaliacao.membroBancaId === item.id),
          })),
          minhaAvaliacao: avaliacoes.find((item) => item.membroBancaId === minhaParticipacao?.id),
        };
        setPagina({ id: bancaId, dados: dadosDaBanca });
      } catch (falha) {
        if (ativo) setPagina({
          id: bancaId, erro: falha instanceof Error ? falha.message : 'Não foi possível carregar os detalhes da banca.',
        });
      }
    }

    void carregar(usuarioId);
    return () => { ativo = false; };
  }, [bancaId, usuarioId]);

  const banca = dados?.banca;
  const voltar = origem === 'orientandos' || !dados?.participo ? '/professor' : '/professor/bancas';

  return (
    <main className="container py-4">
      <Link to={voltar}>Voltar</Link>
      <h1 className="mt-2">Detalhes da banca</h1>
      {!atual && <p role="status">Carregando detalhes…</p>}
      {atual?.erro && <Alert>{atual.erro}</Alert>}
      {dados && banca && (
        <>
          <Card title={dados.titulo}>
            <p><Badge>{banca.status}</Badge></p>
            <dl className="row mb-2">
              <dt className="col-sm-4">Data e hora</dt>
              <dd className="col-sm-8">{new Date(banca.dataHoraInicio).toLocaleString('pt-BR')}</dd>
              <dt className="col-sm-4">Modalidade</dt>
              <dd className="col-sm-8">{modalidades[banca.modalidade]}</dd>
              <dt className="col-sm-4">Duração</dt>
              <dd className="col-sm-8">{banca.duracaoMinutos} minutos</dd>
              {dados.orientador && (
                <>
                  <dt className="col-sm-4">Orientador</dt>
                  <dd className="col-sm-8">{dados.orientador}</dd>
                </>
              )}
            </dl>
            <LocalDaBanca banca={banca} salas={dados.salas} />
            {banca.resultado && <p className="mb-1"><strong>Resultado</strong> {banca.resultado.replaceAll('_', ' ')}</p>}
            {banca.notaFinal !== undefined && <p className="mb-0"><strong>Média final</strong> {mostrarNota(banca.notaFinal)}</p>}
          </Card>
          <Card title="Membros da banca">
            <Table columns={colunas} data={dados.membros} emptyMessage="Nenhum membro cadastrado." />
          </Card>
          <CartaoAvaliacao avaliacao={dados.minhaAvaliacao} participo={dados.participo} />
        </>
      )}
    </main>
  );
}
