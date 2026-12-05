import type { FormEventHandler, ReactNode } from 'react';
import Alert from './Alert';
import Button from './Button';

interface FormularioCadastroProps {
  children: ReactNode;
  ocupado: boolean;
  erro: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onCancel: () => void;
}

export default function FormularioCadastro({
  children, ocupado, erro, onSubmit, onCancel,
}: FormularioCadastroProps) {
  return (
    <form onSubmit={onSubmit} noValidate>
      {erro && <Alert>{erro}</Alert>}
      <fieldset disabled={ocupado}>
        {children}
        <div className="d-flex justify-content-end gap-2">
          <Button variant="outline-secondary" onClick={onCancel}>Cancelar</Button>
          <Button type="submit">{ocupado ? 'Salvando…' : 'Salvar'}</Button>
        </div>
      </fieldset>
    </form>
  );
}
