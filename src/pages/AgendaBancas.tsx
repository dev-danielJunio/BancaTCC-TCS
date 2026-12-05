import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import CamposHorario from '../components/CamposHorario';
import FormularioCadastro from '../components/FormularioCadastro';
import Modal from '../components/Modal';
import Select from '../components/Select';
import Table from '../components/Table';
import { horarioNoFormulario, temConflitoDeSala } from '../models/Banca';
import type { Banca, StatusBanca } from '../models/Banca';
import { dadosDoHorario, diaDentroDoPeriodo, validarHorario } from '../models/HorarioBanca';
import type { ErrosHorario, HorarioBanca } from '../models/HorarioBanca';
import type { Sala } from '../models/Sala';
import type { Tcc } from '../models/Tcc';
import { bancaService } from '../services/bancaService';
import { periodoService } from '../services/periodoService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';

const statusDaAgenda = [
  'SOLICITADA', 'CONFIRMADA', 'REAGENDADA', 'REALIZADA', 'CANCELADA',
] as const;

export default function AgendaBancas() {
  const [bancas, setBancas] = useState<Banca[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const [tccs, setTccs] = useState<Tcc[]>([]);
  const [filtro, setFiltro] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('');
  const [erro, setErro] = useState('');
  const [editada, setEditada] = useState<Banca>();
  const [horario, setHorario] = useState<HorarioBanca>();
  const [errosHorario, setErrosHorario] = useState<ErrosHorario>({});
  const [cancelada, setCancelada] = useState<Banca>();

  useEffect(() => {
    let ativo = true;
    Promise.all([bancaService.listar(), salaService.listar(), tccService.listar()]).then(
      ([agenda, listaSalas, trabalhos]) => {
        if (!ativo) return;
        setBancas(agenda);
        setSalas(listaSalas);
        setTccs(trabalhos);
        setCarregando(false);
      },
      () => {
        if (!ativo) return;
        setErro('Não foi possível carregar a agenda.');
        setCarregando(false);
      },
    );
    return () => { ativo = false; };
  }, []);

  function editar(banca: Banca) {
    setErro('');
    setAviso('');
    setEditada(banca);
    setErrosHorario({});
    setHorario({
      modalidade: banca.modalidade,
      inicio: horarioNoFormulario(banca.dataHoraInicio),
      duracao: String(banca.duracaoMinutos),
      sala: String(banca.salaId ?? ''),
      link: banca.linkRemoto ?? '',
    });
  }

  async function alterar(banca: Banca, status: StatusBanca, novoHorario?: HorarioBanca) {
    if (ocupado) return;
    setErro('');
    setAviso('');
    if (novoHorario) {
      const erros = validarHorario(novoHorario);
      setErrosHorario(erros);
      if (Object.keys(erros).length > 0) return;
    }
    setOcupado(true);
    try {
      const original = await bancaService.buscarPorId(banca.id);
      if (original.status === 'REALIZADA' || original.status === 'CANCELADA') {
        setErro('Esta banca já foi encerrada.');
        return;
      }
      const trabalho = await tccService.buscarPorId(original.tccId);
      const novoAgendamento = novoHorario ? dadosDoHorario(novoHorario) : undefined;
      const dados = novoAgendamento ?? original;
      if (status !== 'CANCELADA') {
        const periodo = await periodoService.buscarPorId(trabalho.periodoId);
        const dia = horarioNoFormulario(dados.dataHoraInicio).slice(0, 10);
        if (!diaDentroDoPeriodo(dia, periodo)) {
          setErro('Escolha uma data dentro da janela de agendamento do período.');
          return;
        }
      }
      if (status !== 'CANCELADA') {
        const agenda = await bancaService.listar();
        if (temConflitoDeSala(agenda, dados.salaId, dados.dataHoraInicio, dados.duracaoMinutos, banca.id)) {
          setErro('A sala já está ocupada nesse horário.');
          return;
        }
      }
      const salva = await bancaService.atualizar(banca.id, { ...novoAgendamento, status });
      try {
        await tccService.atualizar(trabalho.id, { status: status === 'CANCELADA' ? 'APTO_BANCA' : 'AGENDADO' });
      } catch (falha) {
        const { id, ...dadosAnteriores } = original;
        await bancaService.atualizar(id, dadosAnteriores).catch(() => undefined);
        throw falha;
      }
      setBancas((atuais) => atuais.map((item) => item.id === salva.id ? salva : item));
      setAviso('Agenda atualizada.');
      setEditada(undefined);
      setCancelada(undefined);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível atualizar a banca.');
    } finally {
      setOcupado(false);
    }
  }

  function reagendar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editada && horario) void alterar(editada, 'REAGENDADA', horario);
  }

  const colunas = [
    { chave: 'tcc', titulo: 'TCC', render: (banca: Banca) => tccs.find((tcc) => tcc.id === banca.tccId)?.titulo ?? 'TCC ' + banca.tccId },
    { chave: 'data', titulo: 'Data e hora', render: (banca: Banca) => new Date(banca.dataHoraInicio).toLocaleString('pt-BR') },
    { chave: 'local', titulo: 'Sala ou link', render: (banca: Banca) => (
      <>{salas.find((sala) => sala.id === banca.salaId)?.nome}
        {banca.linkRemoto && <div><a href={banca.linkRemoto} target="_blank" rel="noreferrer">Abrir link</a></div>}</>
    ) },
    { chave: 'status', titulo: 'Status', render: (banca: Banca) => <Badge>{banca.status}</Badge> },
  ];

  return (
    <main className="container py-4">
      <Link to="/coordenador">Coordenador</Link>
      <h1 className="mt-2">Agenda de bancas</h1>
      {erro && !editada && !cancelada && <Alert>{erro}</Alert>}
      {aviso && <Alert variant="success">{aviso}</Alert>}
      {carregando ? <p role="status">Carregando agenda…</p> : (
        <>
          <Select id="status-agenda" label="Status" value={filtro} onChange={(event) => setFiltro(event.target.value)}
            options={[{ value: '', label: 'Todos' }, ...statusDaAgenda.map((item) => ({ value: item, label: item }))]} />
          <Table columns={colunas} data={bancas.filter((banca) => !filtro || banca.status === filtro)}
            emptyMessage="Nenhuma banca neste filtro." renderActions={(banca) => {
              if (banca.status === 'CANCELADA' || banca.status === 'REALIZADA') return null;
              return (
                <div className="d-flex flex-wrap gap-2">
                  {banca.status !== 'CONFIRMADA' && <Button size="sm" variant="success" disabled={ocupado}
                    onClick={() => alterar(banca, 'CONFIRMADA')}>Confirmar</Button>}
                  <Button size="sm" variant="outline-primary" disabled={ocupado} onClick={() => editar(banca)}>Reagendar</Button>
                  <Button size="sm" variant="danger" disabled={ocupado} onClick={() => {
                    setErro('');
                    setAviso('');
                    setCancelada(banca);
                  }}>Cancelar banca</Button>
                </div>
              );
            }} />
        </>
      )}
      <Modal show={!!editada} title="Reagendar banca" onClose={() => setEditada(undefined)} closeDisabled={ocupado}>
        {editada && horario && <FormularioCadastro ocupado={ocupado} erro={erro} onSubmit={reagendar} onCancel={() => setEditada(undefined)}>
          <CamposHorario horario={horario} salas={salas} erros={errosHorario} onChange={setHorario} />
        </FormularioCadastro>}
      </Modal>
      <Modal show={!!cancelada} title="Cancelar banca" onClose={() => setCancelada(undefined)} closeDisabled={ocupado}>
        {cancelada && (
          <>
            {erro && <Alert>{erro}</Alert>}
            <p>Confirme o cancelamento da banca.</p>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="outline-secondary" disabled={ocupado} onClick={() => setCancelada(undefined)}>Voltar</Button>
              <Button variant="danger" disabled={ocupado} onClick={() => alterar(cancelada, 'CANCELADA')}>Confirmar cancelamento</Button>
            </div>
          </>
        )}
      </Modal>
    </main>
  );
}
