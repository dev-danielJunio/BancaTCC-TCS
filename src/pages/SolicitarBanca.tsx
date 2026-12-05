import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Alert from '../components/Alert';
import CamposHorario from '../components/CamposHorario';
import Card from '../components/Card';
import FormularioCadastro from '../components/FormularioCadastro';
import Select from '../components/Select';
import { temConflitoDeSala } from '../models/Banca';
import { dadosDoHorario, diaDentroDoPeriodo, validarHorario } from '../models/HorarioBanca';
import type { ErrosHorario, HorarioBanca } from '../models/HorarioBanca';
import type { PapelBanca } from '../models/MembroBanca';
import type { Sala } from '../models/Sala';
import type { Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { bancaService, solicitarBanca } from '../services/bancaService';
import { periodoService } from '../services/periodoService';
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

export default function SolicitarBanca() {
  const navigate = useNavigate();
  const tccId = Number(useParams().tccId);
  const usuarioId = usuarioDaSessao()?.id;
  const [tcc, setTcc] = useState<Tcc>();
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
        if (!ativo) return;
        setTcc(trabalho);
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

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!tcc || ocupado) return;
    setErro('');
    const erros = validarHorario(horario);
    setErrosHorario(erros);
    const membrosInvalidos = escolhidos.some((valor) => !valor) || new Set(escolhidos).size !== lugares.length;
    setErroMembros(membrosInvalidos ? 'Escolha quatro professores diferentes para os papéis da banca.' : '');
    if (membrosInvalidos || Object.keys(erros).length > 0) return;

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
      }, lugares.map(({ papel }, indice) => ({ papel, professorId: Number(escolhidos[indice]) })));
      navigate('/aluno');
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível salvar o agendamento.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <main className="container py-4">
      <Link to="/aluno">Meus TCCs</Link>
      <h1 className="mt-2">Solicitar banca</h1>
      {carregando && <p role="status">Carregando opções…</p>}
      {!tcc && erro && <Alert>{erro}</Alert>}
      {tcc && (
        <Card title={tcc.titulo}>
          <FormularioCadastro ocupado={ocupado} erro={erro} onSubmit={salvar} onCancel={() => navigate('/aluno')}>
            <CamposHorario horario={horario} salas={salas} erros={errosHorario} onChange={setHorario} />
            {lugares.map(({ rotulo }, indice) => (
              <Select key={rotulo} id={'membro-' + indice} label={rotulo} value={escolhidos[indice]} error={erroMembros}
                options={[{ value: '', label: 'Selecione um professor' }, ...docentes.map(({ id, nome }) => ({ value: id, label: nome }))]}
                onChange={(event) => setEscolhidos(escolhidos.map((valor, i) => i === indice ? event.target.value : valor))} />
            ))}
          </FormularioCadastro>
        </Card>
      )}
    </main>
  );
}
