import type { ReactNode } from 'react';
import type { ArquivoTcc } from '../models/ArquivoTcc';
import { tiposArquivo } from '../models/ArquivoTcc';
import Badge from './Badge';
import Table from './Table';

interface HistoricoPdfProps {
  arquivos: ArquivoTcc[];
  renderActions?: (arquivo: ArquivoTcc) => ReactNode;
}

const status = {
  PENDENTE: 'Pendente',
  APROVADO_ORIENTADOR: 'Aprovado pelo orientador',
  REJEITADO: 'Rejeitado',
  PUBLICADO: 'Publicado',
};

const colunas = [
  { chave: 'versao', titulo: 'Versão', render: (arquivo: ArquivoTcc) => arquivo.versao },
  { chave: 'tipo', titulo: 'Tipo', render: (arquivo: ArquivoTcc) => tiposArquivo.find((tipo) => tipo.value === arquivo.tipo)?.label },
  { chave: 'nome', titulo: 'Arquivo', render: (arquivo: ArquivoTcc) => arquivo.nome_original },
  { chave: 'tamanho', titulo: 'Tamanho', render: (arquivo: ArquivoTcc) => Math.ceil(arquivo.tamanho_bytes / 1024) + ' KB' },
  { chave: 'data', titulo: 'Enviado em', render: (arquivo: ArquivoTcc) => new Date(arquivo.enviado_em).toLocaleDateString('pt-BR') },
  { chave: 'status', titulo: 'Status', render: (arquivo: ArquivoTcc) => (
    <Badge variant={arquivo.status === 'REJEITADO' ? 'danger' : arquivo.status === 'PENDENTE' ? 'warning' : 'success'}>
      {status[arquivo.status]}
    </Badge>
  ) },
];

export default function HistoricoPdf({ arquivos, renderActions }: HistoricoPdfProps) {
  return (
    <Table columns={colunas} data={arquivos} renderActions={renderActions} emptyMessage="Nenhuma versão enviada." />
  );
}
