import type { ReactNode } from 'react';
import Alert from './Alert';
import Button from './Button';
import Modal from './Modal';

interface ConfirmarExclusaoProps {
  show: boolean;
  titulo: string;
  ocupado: boolean;
  erro: string;
  fechar: () => void;
  excluir: () => void;
  children: ReactNode;
}

export default function ConfirmarExclusao({
  show, titulo, ocupado, erro, fechar, excluir, children,
}: ConfirmarExclusaoProps) {
  return (
    <Modal show={show} title={titulo} onClose={fechar} closeDisabled={ocupado}>
      {show && (
        <>
          {erro && <Alert>{erro}</Alert>}
          {children}
          <div className="d-flex justify-content-end gap-2">
            <Button variant="outline-secondary" onClick={fechar} disabled={ocupado}>Cancelar</Button>
            <Button variant="danger" onClick={excluir} disabled={ocupado}>
              {ocupado ? 'Excluindo…' : titulo}
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}
