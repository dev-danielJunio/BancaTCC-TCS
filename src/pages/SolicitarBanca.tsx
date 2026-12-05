import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Alert from '../components/Alert';
import CamposHorario from '../components/CamposHorario';
import Card from '../components/Card';
import FormularioCadastro from '../components/FormularioCadastro';
import SelecionarHorarioBanca from '../components/SelecionarHorarioBanca';
import Select from '../components/Select';
import { temConflitoDeSala } from '../models/Banca';
import type { Banca } from '../models/Banca';
import type { Disponibilidade } from '../models/Disponibilidade';
import { motivoHorarioBloqueado } from '../models/HorariosDisponiveis';
import type { MembroBanca } from '../models/MembroBanca';
import { dadosDoHorario, diaDentroDoPeriodo, validarHorario } from '../models/HorarioBanca';
import type { ErrosHorario, HorarioBanca } from '../models/HorarioBanca';
import type { PapelBanca } from '../models/MembroBanca';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';
import type { Sala } from '../models/Sala';
import type { Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { bancaService, solicitarBanca } from '../services/bancaService';
import { periodoService } from '../services/periodoService';
import { disponibilidadeService } from '../services/disponibilidadeService';
import { membroService } from '../services/membroService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { usuarioDaSessao } from '../services/sessao';
import { tccService } from '../services/tccService';

const lugares: { rotulo: string; papel: PapelBanca }[] = [
  { rotulo: 'Presidente', papel: 'PRESIDENTE' },
  { rotulo: 'Avaliador 1', papel: 'AVALIADOR' },
  { rotulo: 'Avaliador 2', papel: 'AVALIADOR' },
  { rotulo: 'Suplente', papel: 'SUPLENTE' },
];

function buscarDadosHorarios(periodoId: number) {
  return Promise.all([
    periodoService.buscarPorId(periodoId), disponibilidadeService.listar(),
    bancaService.listar(), membroService.listar(),
  ]);
}

function motivoFiltros(selecaoCompleta: boolean, horario: HorarioBanca) {
  if (!selecaoCompleta) return 'Escolha quatro professores diferentes para consultar os horários.';
  if (horario.modalidade !== 'REMOTA' && !horario.sala) return 'Selecione uma sala para consultar os horários livres.';
  const duracao = Number(horario.duracao);
  if (!Number.isSafeInteger(duracao) || duracao < 1) return 'Informe a duração da banca em minutos.';
  return '';
}

export default function SolicitarBanca() {
  const navigate = useNavigate();
  const tccId = Number(useParams().tccId);
  const usuarioId = usuarioDaSessao()?.id;
  const [tcc, setTcc] = useState<Tcc>();
  const [periodo, setPeriodo] = useState<PeriodoLetivo>();
  const [intervalos, setIntervalos] = useState<Disponibilidade[]>([]);
  const [bancas, setBancas] = useState<Banca[]>([]);
  const [membros, setMembros] = useState<MembroBanca[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const [docentes, setDocentes] = useState<{ id: number; nome: string }[]>([]);
  const [escolhidos, setEscolhidos] = useState(lugares.map(() => ''));
  const [errosHorario, setErrosHorario] = useState<ErrosHorario>({});
  const [erroMembros, setErroMembros] = useState('');
  const [horario, setHorario] = useState<HorarioBanca>({
    modalidade: 'PRESENCIAL', inicio: '', duracao: '60', sala: '', link: '',
  });
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [agora, setAgora] = useState(Date.now);
  const [atualizandoHorarios, setAtualizandoHorarios] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!usuarioId) return;
    let ativo = true;
    async function carregar(id: number) {
      try {
        const [aluno, trabalho, listaSalas, professores] = await Promise.all([
          alunoService.buscarPelaConta(id),
          tccService.buscarPorId(tccId),
          salaService.listar(),
          professorService.listarComNome(),
        ]);
        if (!aluno || trabalho.alunoId !== aluno.id) throw new Error('Você não pode solicitar uma banca para esse TCC.');
        if (trabalho.status !== 'APTO_BANCA') throw new Error('O TCC precisa estar apto para a banca.');
        const [periodoAtual, disponibilidades, agenda, participacoes] = await buscarDadosHorarios(trabalho.periodoId);
        if (!ativo) return;
        setTcc(trabalho);
        setAgora(Date.now());
        setPeriodo(periodoAtual);
        setIntervalos(disponibilidades);
        setBancas(agenda);
        setMembros(participacoes);
        setSalas(listaSalas);
        setDocentes(professores);
      } catch (falha) {
        if (ativo) setErro(falha instanceof Error ? falha.message : 'Não foi possível abrir o agendamento.');
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    void carregar(usuarioId);
    return () => { ativo = false; };
  }, [tccId, usuarioId]);

  const selecaoCompleta = escolhidos.every(Boolean) && new Set(escolhidos).size === lugares.length;
  const mensagem = motivoFiltros(selecaoCompleta, horario);
  const salaId = horario.modalidade === 'REMOTA' ? null : Number(horario.sala);
  const professorIds = escolhidos.map(Number);

  function verificarHorario(inicio: string, referencia = agora) {
    if (mensagem) return mensagem;
    if (!periodo || !diaDentroDoPeriodo(inicio.slice(0, 10), periodo)) {
      return 'Escolha uma data dentro da janela de agendamento do período.';
    }
    return motivoHorarioBloqueado(inicio, Number(horario.duracao), periodo.fim_agendamento,
      salaId, professorIds, intervalos, bancas, membros, referencia);
  }

  const motivoDoHorario = horario.inicio ? verificarHorario(horario.inicio) : '';
  const horarioSelecionado = Boolean(horario.inicio && !motivoDoHorario);

  async function recarregarHorarios(periodoId: number) {
    const [periodoAtual, disponibilidades, agenda, participacoes] = await buscarDadosHorarios(periodoId);
    setAgora(Date.now());
    setPeriodo(periodoAtual);
    setIntervalos(disponibilidades);
    setBancas(agenda);
    setMembros(participacoes);
  }

  async function atualizarHorarios() {
    if (!tcc || atualizandoHorarios) return;
    setAtualizandoHorarios(true);
    setErro('');
    try {
      await recarregarHorarios(tcc.periodoId);
    } catch {
      setErro('Não foi possível atualizar os horários. Tente novamente.');
    } finally {
      setAtualizandoHorarios(false);
    }
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!tcc || ocupado) return;
    setErro('');
    const erros = validarHorario(horario);
    if (!horario.inicio || verificarHorario(horario.inicio, Date.now())) {
      setAgora(Date.now());
      erros.inicio = 'Selecione um horário em que a sala e todos os membros estejam disponíveis.';
    }
    setErrosHorario(erros);
    setErroMembros(selecaoCompleta ? '' : 'Escolha quatro professores diferentes para os papéis da banca.');
    if (!selecaoCompleta || Object.keys(erros).length > 0) return;

    setOcupado(true);
    setErro('');
    try {
      const [trabalho, agenda, arquivos] = await Promise.all([
        tccService.buscarPorId(tccId),
        bancaService.listar(),
        arquivoService.listarDoTcc(tccId),
      ]);
      if (trabalho.status !== 'APTO_BANCA' || agenda.some((item) => item.tccId === tccId && item.status !== 'CANCELADA')) {
        setErro('Este TCC já tem uma banca ativa ou deixou de estar apto.');
        return;
      }
      const pdf = arquivos.find((item) => item.tipo === 'PRE_BANCA' && item.status === 'APROVADO_ORIENTADOR');
      if (!pdf) { setErro('É necessário um PDF pré-banca aprovado.'); return; }

      const [periodoAtual, salasAtuais, docentesAtuais] = await Promise.all([
        periodoService.buscarPorId(trabalho.periodoId), salaService.listar(), professorService.listar(),
      ]);
      setPeriodo(periodoAtual);
      const dia = horario.inicio.slice(0, 10);
      if (!diaDentroDoPeriodo(dia, periodoAtual)) {
        setErro('Escolha uma data dentro da janela de agendamento do período.');
        return;
      }
      const dados = dadosDoHorario(horario);
      if (dados.salaId !== null && !salasAtuais.some((sala) => sala.id === dados.salaId)) {
        setErro('Esta sala não está mais disponível.');
        return;
      }
      if (escolhidos.some((id) => !docentesAtuais.some((docente) => docente.id === Number(id)))) {
        setErro('Um dos professores selecionados não está mais disponível.');
        return;
      }
      if (temConflitoDeSala(agenda, dados.salaId, dados.dataHoraInicio, dados.duracaoMinutos)) {
        setErro('A sala já está ocupada nesse horário.');
        return;
      }

      await solicitarBanca({
        ...dados, tccId, arquivoAvaliadoId: pdf.id, status: 'SOLICITADA', criadoEm: new Date().toISOString(),
      }, lugares.map(({ papel }, indice) => ({ papel, professorId: professorIds[indice] })));
      navigate('/aluno');
    } catch (falha) {
      try {
        await recarregarHorarios(tcc.periodoId);
      } catch { /* A mensagem da falha original continua visível. */ }
      setErro(falha instanceof Error ? falha.message : 'Não foi possível salvar o agendamento.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <main className="container py-4">
      <Link to="/aluno/solicitar-banca">Voltar à seleção de TCCs</Link>
      <h1 className="mt-2">Solicitar banca</h1>
      {carregando && <p role="status">Carregando opções…</p>}
      {!tcc && erro && <Alert>{erro}</Alert>}
      {tcc && (
        <>
          <p className="text-body-secondary">{tcc.titulo}</p>
          <FormularioCadastro ocupado={ocupado} erro={erro} onSubmit={salvar}
            onCancel={() => navigate('/aluno')} textoSalvar="Enviar solicitação" salvarDesabilitado={!horarioSelecionado || atualizandoHorarios}>
            <div className="grid-solicitacao">
              <Card title="Membros da banca">
                {lugares.map(({ rotulo }, indice) => (
                  <Select key={rotulo} id={'membro-' + indice} label={rotulo} value={escolhidos[indice]} error={erroMembros}
                    options={[{ value: '', label: 'Selecione um professor' }, ...docentes.map(({ id, nome }) => ({ value: id, label: nome }))]}
                    onChange={(event) => {
                      setEscolhidos(escolhidos.map((valor, i) => i === indice ? event.target.value : valor));
                      setHorario((atual) => ({ ...atual, inicio: '' }));
                    }} />
                ))}
              </Card>
              <Card title="Local e modalidade">
                <CamposHorario configurarLocal horario={horario} salas={salas} erros={errosHorario} onChange={(novo) => {
                  const mesmosFiltros = novo.sala === horario.sala && novo.modalidade === horario.modalidade && novo.duracao === horario.duracao;
                  setHorario(mesmosFiltros ? novo : { ...novo, inicio: '' });
                }} />
              </Card>
            </div>
            {periodo && (
              <SelecionarHorarioBanca periodo={periodo} horario={horario.inicio} erro={motivoDoHorario || errosHorario.inicio}
                agora={agora} mensagem={mensagem} verificarHorario={verificarHorario}
                atualizando={atualizandoHorarios} onAtualizar={atualizarHorarios}
                onChange={(inicio) => {
                  setHorario((atual) => ({ ...atual, inicio }));
                  setErrosHorario((atuais) => ({ ...atuais, inicio: undefined }));
                }} />
            )}
            {horarioSelecionado && (
              <div className="resumo-horario mb-3" role="status">
                <h3 className="h6 mb-1">Horário selecionado</h3>
                <p className="mb-1">{new Date(horario.inicio).toLocaleString('pt-BR', {
                  dateStyle: 'short', timeStyle: 'short',
                })} · {horario.duracao} minutos</p>
                <p className="small text-success mb-0">{horario.modalidade === 'REMOTA'
                  ? 'Todos os membros estão disponíveis.'
                  : 'A sala e todos os membros estão disponíveis.'}</p>
              </div>
            )}
          </FormularioCadastro>
        </>
      )}
    </main>
  );
}
