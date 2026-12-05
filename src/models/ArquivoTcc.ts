export type TipoArquivoTcc = 'PRE_BANCA' | 'VERSAO_CORRIGIDA' | 'VERSAO_FINAL';
export type StatusArquivoTcc = 'PENDENTE' | 'APROVADO_ORIENTADOR' | 'REJEITADO' | 'PUBLICADO';

export interface ArquivoTcc {
  id: number;
  tccId: number;
  enviadoPorId: number;
  tipo: TipoArquivoTcc;
  versao: number;
  nome_original: string;
  mime_type: 'application/pdf';
  tamanho_bytes: number;
  hash_sha256?: string;
  enviado_em: string;
  status: StatusArquivoTcc;
  observacao?: string;
}

export const tiposArquivo = [
  { value: 'PRE_BANCA', label: 'Pré-banca' },
  { value: 'VERSAO_CORRIGIDA', label: 'Versão corrigida' },
  { value: 'VERSAO_FINAL', label: 'Versão final' },
] as const;

export function validarPdf(arquivo: File | null) {
  if (!arquivo) return 'Selecione um PDF.';
  if ((arquivo.type && arquivo.type !== 'application/pdf') || !arquivo.name.toLowerCase().endsWith('.pdf')) {
    return 'Selecione um arquivo PDF.';
  }
  if (arquivo.size === 0) return 'O PDF está vazio.';
  if (arquivo.size > 20 * 1024 * 1024) return 'O PDF deve ter até 20 MB.';
  return '';
}

export async function hashDoPdf(arquivo: File) {
  const bytes = await arquivo.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
