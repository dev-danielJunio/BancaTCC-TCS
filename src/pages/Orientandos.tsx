import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import HistoricoPdf from '../components/HistoricoPdf';
import type { ArquivoTcc, StatusArquivoTcc } from '../models/ArquivoTcc';
import type { Banca } from '../models/Banca';
import type { Tcc } from '../models/Tcc';
import { arquivoService } from '../services/arquivoService';
import { bancaService } from '../services/bancaService';
import { professorService } from '../services/professorService';
import { usuarioDaSessao } from '../services/sessao';
import { tccService } from '../services/tccService';

export default function Orientandos() {
  const usuarioId = usuarioDaSessao()?.id;
  const [tccs, setTccs] = useState<Tcc[]>([]);
  const [bancas, setBancas] = useState<Banca[]>([]);
  const [selecionado, setSelecionado] = useState<Tcc>();
  const [arquivos, setArquivos] = useState<ArquivoTcc[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    if (!usuarioId) return;
    let ativo = true;
    async function carregar(id: number) {
      try {
        const professor = await professorService.buscarPelaConta(id);
        if (!professor) throw new Error('Sua conta precisa estar vinculada ao cadastro de um professor.');
        const [trabalhos, agenda] = await Promise.all([
          tccService.listarDoOrientador(professor.id), bancaService.listar(),
        ]);
        if (ativo) {
          setTccs(trabalhos);
          setBancas(agenda);
        }
      } catch (falha) {
        if (ativo) setErro(falha instanceof Error ? falha.message : 'Não foi possível carregar os orientandos.');
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    void carregar(usuarioId);
    return () => { ativo = false; };
  }, [usuarioId]);

  async function abrir(tcc: Tcc) {
    setOcupado(true);
    setErro('');
    setAviso('');
    try {
      setArquivos(await arquivoService.listarDoTcc(tcc.id));
      setSelecionado(tcc);
    } catch {
      setErro('Não foi possível carregar o histórico de versões.');
    } finally {
      setOcupado(false);
    }
  }

  async function revisar(arquivo: ArquivoTcc, status: StatusArquivoTcc) {
    if (!selecionado || ocupado) return;
    setOcupado(true);
    setErro('');
    setAviso('');
    try {
      const versaoAtual = await arquivoService.buscarPorId(arquivo.id);
      if (versaoAtual.status !== 'PENDENTE' && versaoAtual.status !== status) {
        setArquivos((atuais) => atuais.map((item) => item.id === versaoAtual.id ? versaoAtual : item));
        setErro('Esta versão já foi revisada.');
        return;
      }
      const revisado = await arquivoService.atualizar(arquivo.id, { status });
      setArquivos((atuais) => atuais.map((item) => item.id === revisado.id ? revisado : item));
      if (status === 'APROVADO_ORIENTADOR' && arquivo.tipo === 'PRE_BANCA') {
        const atual = await tccService.buscarPorId(selecionado.id);
        const tcc = atual.status === 'EM_ANDAMENTO'
          ? await tccService.atualizar(atual.id, { status: 'APTO_BANCA' })
          : atual;
        setSelecionado(tcc);
        setTccs((atuais) => atuais.map((item) => item.id === tcc.id ? tcc : item));
      }
      setAviso(status === 'REJEITADO' ? 'Versão rejeitada.' : 'Versão aprovada.');
    } catch {
      setErro('Não foi possível concluir a revisão. Tente novamente.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <main className="container py-4">
      <header className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1>Professor</h1>
        <Link className="btn btn-outline-primary" to="/professor/bancas">Minhas bancas</Link>
      </header>
      <h2 className="h4">Orientandos</h2>
      {erro && <Alert>{erro}</Alert>}
      {aviso && <Alert variant="success">{aviso}</Alert>}
      {carregando && <p role="status">Carregando orientandos…</p>}
      {!carregando && !erro && tccs.length === 0 && <p>Nenhum TCC sob sua orientação.</p>}
      {tccs.map((tcc) => {
        const banca = bancas.find((item) => item.tccId === tcc.id && item.status !== 'CANCELADA');
        return (
          <Card key={tcc.id} title={tcc.titulo}>
            <p>{tcc.status.replaceAll('_', ' ')}</p>
            <div className="d-flex flex-wrap gap-2">
              <Button variant="outline-primary" disabled={ocupado} onClick={() => abrir(tcc)}>Ver versões</Button>
              {banca && <Link className="btn btn-outline-primary" to={'/professor/bancas/' + banca.id}
                state={{ origem: 'orientandos' }}>Ver detalhes</Link>}
            </div>
          </Card>
        );
      })}
      {selecionado && (
        <Card title={'Versões de ' + selecionado.titulo}>
          <HistoricoPdf arquivos={arquivos} renderActions={(arquivo) => {
            const liberarTcc = arquivo.status === 'APROVADO_ORIENTADOR' && arquivo.tipo === 'PRE_BANCA'
              && selecionado.status === 'EM_ANDAMENTO';
            if (arquivo.status !== 'PENDENTE' && !liberarTcc) return null;
            return (
              <div className="d-flex gap-2">
                <Button size="sm" variant="success" disabled={ocupado}
                  onClick={() => revisar(arquivo, 'APROVADO_ORIENTADOR')}>{liberarTcc ? 'Liberar TCC' : 'Aprovar'}</Button>
                {!liberarTcc && <Button size="sm" variant="danger" disabled={ocupado}
                  onClick={() => revisar(arquivo, 'REJEITADO')}>Rejeitar</Button>}
              </div>
            );
          }} />
        </Card>
      )}
    </main>
  );
}
