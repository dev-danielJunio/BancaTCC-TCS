import type { ReactNode } from 'react';

export interface Coluna<T> {
  chave: string;
  titulo: string;
  render: (registro: T) => ReactNode;
}

interface TableProps<T> {
  columns: readonly Coluna<T>[];
  data: readonly T[];
  renderActions?: (registro: T) => ReactNode;
  emptyMessage?: string;
}

export default function Table<T extends { id: number }>({
  columns,
  data,
  renderActions,
  emptyMessage = 'Nenhum registro cadastrado.',
}: TableProps<T>) {
  const totalColunas = columns.length + (renderActions ? 1 : 0);

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle">
        <thead>
          <tr>
            {columns.map(({ chave, titulo }) => <th key={chave} scope="col">{titulo}</th>)}
            {renderActions && <th scope="col">Ações</th>}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr><td colSpan={totalColunas}>{emptyMessage}</td></tr>
          ) : data.map((registro) => (
            <tr key={registro.id}>
              {columns.map(({ chave, render }) => <td key={chave}>{render(registro)}</td>)}
              {renderActions && <td>{renderActions(registro)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
