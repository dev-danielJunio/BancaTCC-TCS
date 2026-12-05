import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import FormularioCadastro from '../components/FormularioCadastro';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Table from '../components/Table';
import type { Disponibilidade } from '../models/Disponibilidade';
import { disponibilidadeService } from '../services/disponibilidadeService';
import { professorService } from '../services/professorService';
import { usuarioDaSessao } from '../services/sessao';

const colunas = [
  { chave: 'inicio', titulo: 'Início', render: (item: Disponibilidade) => new Date(item.inicio).toLocaleString('pt-BR') },
  { chave: 'fim', titulo: 'Fim', render: (item: Disponibilidade) => new Date(item.fim).toLocaleString('pt-BR') },
];

export default function DisponibilidadeProfessor() {
  const usuarioId = usuarioDaSessao()?.id;
  const [intervalos, setIntervalos] = useState<Disponibilidade[]>([]);
  const [professorId, setProfessorId] = useState<number>();
  const [modal, setModal] = useState<'novo' | Disponibilidade | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    if (!usuarioId) return;
    let ativo = true;
    async function carregar(id: number) {
      try {
        const professor = await professorService.buscarPelaConta(id);
        if (!professor) throw new Error('Sua conta precisa estar vinculada ao cadastro de um professor.');
        const lista = await disponibilidadeService.listarDoProfessor(professor.id);
        if (ativo) { setProfessorId(professor.id); setIntervalos(lista); }
      } catch (falha) {
        if (ativo) setErro(falha instanceof Error ? falha.message : 'Não foi possível carregar os horários.');
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    void carregar(usuarioId);
    return () => { ativo = false; };
  }, [usuarioId]);

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!professorId || !modal || ocupado) return;
    setOcupado(true);
    setErro('');
    try {
      if (modal === 'novo') {
        const campos = new FormData(event.currentTarget);
        const inicio = new Date(String(campos.get('inicio')));
        const fim = new Date(String(campos.get('fim')));
        if (!Number.isFinite(inicio.getTime()) || !Number.isFinite(fim.getTime()) || fim <= inicio) {
          setErro('Informe o início e um fim posterior ao início.');
          return;
        }
        const salvo = await disponibilidadeService.criar({ professorId, inicio: inicio.toISOString(), fim: fim.toISOString() });
        setIntervalos((atuais) => [...atuais, salvo]);
        setAviso('Horário cadastrado.');
      } else {
        await disponibilidadeService.excluir(modal.id);
        setIntervalos((atuais) => atuais.filter((item) => item.id !== modal.id));
        setAviso('Horário removido.');
      }
      setModal(null);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível salvar o horário.');
    } finally { setOcupado(false); }
  }

  function abrir(item: 'novo' | Disponibilidade) {
    setErro('');
    setAviso('');
    setModal(item);
  }

  return (
    <main className="container py-4">
      <header className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div><h1>Minha disponibilidade</h1><p className="text-body-secondary mb-0">Cadastre os horários em que você pode participar de bancas.</p></div>
        <Button disabled={!professorId} onClick={() => abrir('novo')}>Novo horário</Button>
      </header>
      {carregando && <p role="status">Carregando horários…</p>}
      {erro && !modal && <Alert>{erro}</Alert>}
      {aviso && <Alert variant="success">{aviso}</Alert>}
      {professorId && <div className="card card-body"><Table columns={colunas} data={intervalos}
        emptyMessage="Nenhum horário cadastrado." renderActions={(item) =>
          <Button size="sm" variant="danger" onClick={() => abrir(item)}>Remover</Button>} /></div>}
      <Modal show={modal !== null} title={modal === 'novo' ? 'Novo horário' : 'Remover horário'}
        onClose={() => setModal(null)} closeDisabled={ocupado}>
        {modal && <FormularioCadastro ocupado={ocupado} erro={erro} onSubmit={salvar} onCancel={() => setModal(null)}>
          {modal === 'novo' ? <>
            <Input id="inicio-disponivel" name="inicio" label="Início" type="datetime-local" required />
            <Input id="fim-disponivel" name="fim" label="Fim" type="datetime-local" required />
          </> : <p>Remover este horário da sua disponibilidade?</p>}
        </FormularioCadastro>}
      </Modal>
    </main>
  );
}
