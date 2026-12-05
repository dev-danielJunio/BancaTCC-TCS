import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import FileInput from '../components/FileInput';
import HistoricoPdf from '../components/HistoricoPdf';
import Select from '../components/Select';
import type { ArquivoTcc } from '../models/ArquivoTcc';
import { hashDoPdf, tiposArquivo, validarPdf } from '../models/ArquivoTcc';
import type { Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { usuarioDaSessao } from '../services/sessao';
import { tccService } from '../services/tccService';

export default function EnvioPdf() {
  const tccId = Number(useParams().tccId);
  const usuarioId = usuarioDaSessao()?.id;
  const [tcc, setTcc] = useState<Tcc>();
  const [arquivos, setArquivos] = useState<ArquivoTcc[]>([]);
  const [tipo, setTipo] = useState('PRE_BANCA');
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [versaoInput, setVersaoInput] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [erroArquivo, setErroArquivo] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    if (!usuarioId) return;
    let ativo = true;
    async function carregar(id: number) {
      try {
        const [aluno, trabalho] = await Promise.all([
          alunoService.buscarPelaConta(id),
          tccService.buscarPorId(tccId),
        ]);
        if (!aluno || trabalho.alunoId !== aluno.id) throw new Error();
        const historico = await arquivoService.listarDoTcc(tccId);
        if (!ativo) return;
        setTcc(trabalho);
        setArquivos(historico);
      } catch {
        if (ativo) setErro('Não foi possível abrir esse TCC.');
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    void carregar(usuarioId);
    return () => { ativo = false; };
  }, [tccId, usuarioId]);

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!tcc || !usuarioId || ocupado) return;
    const mensagem = validarPdf(arquivo);
    const tipoEscolhido = tiposArquivo.find((item) => item.value === tipo)?.value;
    setErroArquivo(mensagem);
    setErro('');
    setAviso('');
    if (mensagem || !arquivo || !tipoEscolhido) return;

    setOcupado(true);
    try {
      const historico = await arquivoService.listarDoTcc(tccId);
      if (await arquivo.slice(0, 5).text() !== '%PDF-') {
        setErroArquivo('O conteúdo do arquivo não é um PDF.');
        return;
      }
      const enviado = await arquivoService.criar({
        tccId,
        enviadoPorId: usuarioId,
        tipo: tipoEscolhido,
        versao: (historico[0]?.versao ?? 0) + 1,
        nome_original: arquivo.name,
        mime_type: 'application/pdf',
        tamanho_bytes: arquivo.size,
        hash_sha256: await hashDoPdf(arquivo),
        enviado_em: new Date().toISOString(),
        status: 'PENDENTE',
      });
      setArquivos([enviado, ...historico]);
      setArquivo(null);
      setVersaoInput((anterior) => anterior + 1);
      setAviso('Versão registrada.');
    } catch {
      setErro('Não foi possível registrar o PDF. Tente novamente.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <main className="container py-4">
      <Link to="/aluno/meu-tcc">Voltar aos TCCs</Link>
      <h1 className="mt-2">PDF e versões</h1>
      {carregando && <p role="status">Carregando versões…</p>}
      {erro && <Alert>{erro}</Alert>}
      {aviso && <Alert variant="success">{aviso}</Alert>}
      {tcc && (
        <>
          <p>{tcc.titulo}</p>
          <div className="grid-pdf">
          <Card title="Nova versão">
            <form onSubmit={enviar}>
              <fieldset disabled={ocupado}>
                <Select id="tipo-pdf" label="Tipo de versão" options={tiposArquivo} value={tipo}
                  onChange={(event) => setTipo(event.target.value)} />
                <div className="area-pdf">
                <FileInput key={versaoInput} id="arquivo-pdf" label="Arquivo PDF" accept="application/pdf"
                  error={erroArquivo} onChange={(event) => setArquivo(event.target.files?.[0] ?? null)} />
                <p className="small text-body-secondary mb-0">Somente PDF, até 20 MB.</p>
                </div>
                <div className="d-grid mt-3"><Button type="submit">{ocupado ? 'Enviando…' : 'Enviar PDF'}</Button></div>
              </fieldset>
            </form>
          </Card>
          <Card title="Histórico de versões"><HistoricoPdf arquivos={arquivos} /></Card>
          </div>
        </>
      )}
    </main>
  );
}
