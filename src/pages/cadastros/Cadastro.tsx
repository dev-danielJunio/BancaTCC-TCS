import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/Alert';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Table from '../../components/Table';
import type { Coluna } from '../../components/Table';
import type { criarCrudService } from '../../services/crudService';

type Registro = { id: number };
type Acao<T> = { tipo: 'criar' } | { tipo: 'editar' | 'excluir'; registro: T };

export interface FormularioCadastroProps<T extends Registro> {
  registro?: T;
  registros: readonly T[];
  ocupado: boolean;
  erro: string;
  onSave: (dados: Omit<T, 'id'>) => Promise<void>;
  onCancel: () => void;
}

interface CadastroProps<T extends Registro> {
  titulo: string;
  entidade: string;
  artigo: 'a' | 'o';
  servico: ReturnType<typeof criarCrudService<T>>;
  carregar?: () => Promise<T[]>;
  acoes?: ReactNode;
  renderAcoes?: (registro: T) => ReactNode;
  colunas: readonly Coluna<T>[];
  identificar: (registro: T) => string;
  renderFormulario: (props: FormularioCadastroProps<T>) => ReactNode;
}

export default function Cadastro<T extends Registro>({
  titulo,
  entidade,
  artigo,
  servico,
  carregar = servico.listar,
  acoes,
  renderAcoes,
  colunas,
  identificar,
  renderFormulario,
}: CadastroProps<T>) {
  const [registros, setRegistros] = useState<T[]>([]);
  const [situacao, setSituacao] = useState<'carregando' | 'pronta' | 'erro'>('carregando');
  const [tentativa, setTentativa] = useState(0);
  const [acao, setAcao] = useState<Acao<T> | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('');
  const [erroOperacao, setErroOperacao] = useState('');

  const plural = titulo.toLowerCase();
  const nome = entidade.charAt(0).toUpperCase() + entidade.slice(1);
  const titulos = { criar: `Nov${artigo} ${entidade}`, editar: `Editar ${entidade}`, excluir: `Excluir ${entidade}` };

  useEffect(() => {
    let ativa = true;
    carregar().then(
      (dados) => {
        if (!ativa) return;
        setRegistros(dados);
        setSituacao('pronta');
      },
      () => {
        if (ativa) setSituacao('erro');
      },
    );
    return () => { ativa = false; };
  }, [carregar, tentativa]);

  function abrir(acaoEscolhida: Acao<T>) {
    setAviso('');
    setErroOperacao('');
    setAcao(acaoEscolhida);
  }

  function fechar() {
    if (!ocupado) setAcao(null);
  }

  async function salvar(dados: Omit<T, 'id'>) {
    if (!acao || acao.tipo === 'excluir' || ocupado) return;
    const registroEditado = acao.tipo === 'editar' ? acao.registro : undefined;

    setOcupado(true);
    setErroOperacao('');
    try {
      const salvo = registroEditado
        ? await servico.atualizar(registroEditado.id, dados)
        : await servico.criar(dados);
      setRegistros((atuais) => registroEditado
        ? atuais.map((registro) => registro.id === salvo.id ? salvo : registro)
        : [...atuais, salvo]);
      setAviso(`${nome} ${registroEditado ? 'atualizad' : 'cadastrad'}${artigo}.`);
      setAcao(null);
    } catch {
      setErroOperacao(`Não foi possível salvar ${artigo} ${entidade}. Tente novamente.`);
    } finally {
      setOcupado(false);
    }
  }

  async function excluir() {
    if (acao?.tipo !== 'excluir' || ocupado) return;
    const { id } = acao.registro;

    setOcupado(true);
    setErroOperacao('');
    try {
      await servico.excluir(id);
      setRegistros((atuais) => atuais.filter((registro) => registro.id !== id));
      setAviso(`${nome} excluíd${artigo}.`);
      setAcao(null);
    } catch (falha) {
      const mensagem = falha instanceof Error ? falha.message : `Não foi possível excluir ${artigo} ${entidade}. Tente novamente.`;
      setErroOperacao(mensagem);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <main className="container py-4">
      <nav aria-label="Navegação do coordenador" className="mb-3">
        <Link to="/coordenador">Coordenador</Link>
      </nav>
      <header className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h1 className="mb-0">{titulo}</h1>
        <div className="d-flex flex-wrap gap-2">
          {acoes}
          <Button onClick={() => abrir({ tipo: 'criar' })} disabled={situacao !== 'pronta'}>
            {titulos.criar}
          </Button>
        </div>
      </header>

      {aviso && <Alert variant="success">{aviso}</Alert>}
      {situacao === 'carregando' && (
        <div role="status" className="d-flex align-items-center gap-2">
          <span className="spinner-border spinner-border-sm" aria-hidden="true" />
          Carregando {plural}…
        </div>
      )}
      {situacao === 'erro' && (
        <>
          <Alert>Não foi possível carregar {artigo}s {plural}.</Alert>
          <Button variant="outline-primary" onClick={() => {
            setSituacao('carregando');
            setTentativa((anterior) => anterior + 1);
          }}>
            Tentar novamente
          </Button>
        </>
      )}
      {situacao === 'pronta' && (
        <Table
          columns={colunas}
          data={registros}
          emptyMessage={`${artigo === 'a' ? 'Nenhuma' : 'Nenhum'} ${entidade} cadastrad${artigo}.`}
          renderActions={(registro) => (
            <div className="d-flex flex-wrap gap-2">
              {renderAcoes?.(registro)}
              <Button variant="outline-primary" size="sm" onClick={() => abrir({ tipo: 'editar', registro })}>
                Editar
              </Button>
              <Button variant="danger" size="sm" onClick={() => abrir({ tipo: 'excluir', registro })}>
                Excluir
              </Button>
            </div>
          )}
        />
      )}

      <Modal
        show={acao !== null}
        title={acao ? titulos[acao.tipo] : ''}
        onClose={fechar}
        closeDisabled={ocupado}
      >
        {acao?.tipo === 'excluir' && (
          <>
            {erroOperacao && <Alert>{erroOperacao}</Alert>}
            <p>Deseja excluir {artigo} {entidade} <strong>{identificar(acao.registro)}</strong>?</p>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="outline-secondary" onClick={fechar} disabled={ocupado}>Cancelar</Button>
              <Button variant="danger" onClick={excluir} disabled={ocupado}>
                {ocupado ? 'Excluindo…' : titulos.excluir}
              </Button>
            </div>
          </>
        )}
        {acao && acao.tipo !== 'excluir' && renderFormulario({
          registro: acao.tipo === 'editar' ? acao.registro : undefined,
          registros,
          ocupado,
          erro: erroOperacao,
          onSave: salvar,
          onCancel: fechar,
        })}
      </Modal>
    </main>
  );
}
