import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import FormularioCadastro from '../components/FormularioCadastro';
import Input from '../components/Input';
import Modal from '../components/Modal';
import TextArea from '../components/TextArea';
import LocalDaBanca from '../components/LocalDaBanca';
import { podeAvaliar } from '../models/Banca';
import type { Sala } from '../models/Sala';
import { salaService } from '../services/salaService';
import { mostrarNota } from '../models/Avaliacao';
import type { Banca } from '../models/Banca';
import type { MembroBanca } from '../models/MembroBanca';
import type { Tcc } from '../models/Tcc';
import { avaliacaoService } from '../services/avaliacaoService';
import { bancaService } from '../services/bancaService';
import { membroService } from '../services/membroService';
import { professorService } from '../services/professorService';
import { usuarioDaSessao } from '../services/sessao';
import { tccService } from '../services/tccService';

interface BancaDoProfessor {
  membro: MembroBanca;
  banca: Banca;
  tcc?: Tcc;
  notaRegistrada?: number;
}

export default function AvaliacaoBanca() {
  const usuarioId = usuarioDaSessao()?.id;
  const [bancas, setBancas] = useState<BancaDoProfessor[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const [escolhida, setEscolhida] = useState<BancaDoProfessor>();
  const [nota, setNota] = useState('');
  const [parecer, setParecer] = useState('');
  const [correcoes, setCorrecoes] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [errosCampos, setErrosCampos] = useState<{ nota?: string; parecer?: string }>({});
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    if (!usuarioId) return;
    let ativo = true;
    async function carregar(id: number) {
      try {
        const professor = await professorService.buscarPelaConta(id);
        if (!professor) throw new Error('Sua conta precisa estar vinculada ao cadastro de um professor.');
        const [membros, agenda, trabalhos, listaSalas] = await Promise.all([
          membroService.listarDoProfessor(professor.id), bancaService.listar(), tccService.listar(), salaService.listar(),
        ]);
        const avaliacoes = await avaliacaoService.listarDosMembros(membros.map((membro) => membro.id));
        const minhas: BancaDoProfessor[] = [];
        for (const membro of membros) {
          const banca = agenda.find((item) => item.id === membro.bancaId);
          if (!banca) continue;
          minhas.push({
            membro,
            banca,
            tcc: trabalhos.find((item) => item.id === banca.tccId),
            notaRegistrada: avaliacoes.find((item) => item.membroBancaId === membro.id)?.nota,
          });
        }
        if (ativo) {
          setBancas(minhas);
          setSalas(listaSalas);
        }
      } catch (falha) {
        if (ativo) setErro(falha instanceof Error ? falha.message : 'Não foi possível carregar as bancas.');
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    void carregar(usuarioId);
    return () => { ativo = false; };
  }, [usuarioId]);

  async function abrir(participacao: BancaDoProfessor) {
    setOcupado(true);
    setErro('');
    setAviso('');
    try {
      const anterior = await avaliacaoService.buscarDoMembro(participacao.membro.id);
      setNota(anterior ? String(anterior.nota) : '');
      setParecer(anterior?.parecer ?? '');
      setCorrecoes(anterior?.exige_correcoes ?? false);
      setErrosCampos({});
      setEscolhida(participacao);
    } catch {
      setErro('Não foi possível carregar a avaliação.');
    } finally {
      setOcupado(false);
    }
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!escolhida || !usuarioId || ocupado) return;
    const valor = Number(nota);
    const problemas: { nota?: string; parecer?: string } = {};
    if (!nota.trim() || !Number.isFinite(valor) || valor < 0 || valor > 10 ||
        Math.abs(valor - Math.round(valor * 100) / 100) > 1e-8) {
      problemas.nota = 'Informe uma nota de 0 a 10 com até duas casas decimais.';
    }
    if (!parecer.trim()) problemas.parecer = 'Informe o parecer.';
    setErrosCampos(problemas);
    if (problemas.nota || problemas.parecer) return;

    setOcupado(true);
    setErro('');
    try {
      const atualizada = await avaliacaoService.registrar(usuarioId, {
        membroBancaId: escolhida.membro.id, nota: valor, parecer: parecer.trim(), exige_correcoes: correcoes,
      });
      setBancas((atuais) => atuais.map((item) => {
        if (item.banca.id !== atualizada.id) return item;
        const notaRegistrada = item.membro.id === escolhida.membro.id ? valor : item.notaRegistrada;
        return { ...item, banca: atualizada, notaRegistrada };
      }));
      setAviso('Avaliação registrada.');
      setEscolhida(undefined);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível concluir a avaliação.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <main className="container py-4">
      <Link to="/professor">Orientandos</Link>
      <h1 className="mt-2">Minhas bancas</h1>
      <p className="text-body-secondary">Bancas em que você foi escolhido como membro.</p>
      {erro && !escolhida && <Alert>{erro}</Alert>}
      {aviso && <Alert variant="success">{aviso}</Alert>}
      {carregando && <p role="status">Carregando bancas…</p>}
      {!carregando && !erro && bancas.length === 0 && <p>Nenhuma banca atribuída a você.</p>}
      {bancas.map((item) => {
        const avaliacaoLiberada = podeAvaliar(item.banca);
        const temNota = item.notaRegistrada !== undefined;
        return (
          <Card key={item.membro.id} title={item.tcc?.titulo ?? 'Banca ' + item.banca.id}>
            <p>{item.membro.papel} · {new Date(item.banca.dataHoraInicio).toLocaleString('pt-BR')}</p>
            <p><Badge>{item.banca.status}</Badge></p>
            {item.notaRegistrada !== undefined && (
              <p>
                <Badge variant="success">Avaliação registrada</Badge>
                <span className="ms-2">Sua nota {mostrarNota(item.notaRegistrada)}</span>
              </p>
            )}
            {!temNota && avaliacaoLiberada && <p><Badge variant="warning">Avaliação pendente</Badge></p>}
            {item.banca.resultado && <p>
              Resultado {item.banca.resultado.replaceAll('_', ' ')}
              {item.banca.notaFinal !== undefined && <> · Média final {mostrarNota(item.banca.notaFinal)}</>}
            </p>}
            <LocalDaBanca banca={item.banca} salas={salas} />
            {item.banca.status === 'CONFIRMADA' && !avaliacaoLiberada && (
              <p className="text-body-secondary">Avaliação disponível a partir do horário da defesa.</p>
            )}
            <div className="d-flex flex-wrap gap-2">
              <Link className="btn btn-outline-primary" to={'/professor/bancas/' + item.banca.id}>Ver detalhes</Link>
              {avaliacaoLiberada && (
                <Button disabled={ocupado} onClick={() => abrir(item)}>
                  {temNota ? 'Editar avaliação' : 'Registrar avaliação'}
                </Button>
              )}
            </div>
          </Card>
        );
      })}
      <Modal amplo show={!!escolhida} title="Avaliação da banca" onClose={() => setEscolhida(undefined)} closeDisabled={ocupado}>
        {escolhida && (
          <div className="grid-avaliacao">
          <section className="resumo-horario">
            <h3 className="h6 mb-2">{escolhida.tcc?.titulo ?? 'Banca ' + escolhida.banca.id}</h3>
            <p className="small mb-2">{escolhida.membro.papel} · {new Date(escolhida.banca.dataHoraInicio).toLocaleString('pt-BR')}</p>
            <LocalDaBanca banca={escolhida.banca} salas={salas} />
          </section>
          <FormularioCadastro ocupado={ocupado} erro={erro} onSubmit={salvar} onCancel={() => setEscolhida(undefined)}>
            <Input id="nota-banca" label="Nota" type="number" min={0} max={10} step="0.01" error={errosCampos.nota}
              value={nota} onChange={(event) => setNota(event.target.value)} />
            <TextArea id="parecer-banca" label="Parecer" rows={4} error={errosCampos.parecer} value={parecer} onChange={(event) => setParecer(event.target.value)} />
            <div className="form-check mb-3">
              <input className="form-check-input" id="correcoes-banca" type="checkbox" checked={correcoes}
                onChange={(event) => setCorrecoes(event.target.checked)} />
              <label className="form-check-label" htmlFor="correcoes-banca">Exige correções</label>
            </div>
          </FormularioCadastro>
          </div>
        )}
      </Modal>
    </main>
  );
}
