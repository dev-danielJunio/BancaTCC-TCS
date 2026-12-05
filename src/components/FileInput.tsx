import type { ChangeEventHandler } from 'react';
import Input from './Input';

interface FileInputProps {
  id: string;
  label: string;
  accept: string;
  error?: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
}

export default function FileInput({ id, label, accept, error, onChange }: FileInputProps) {
  return <Input id={id} label={label} type="file" accept={accept} error={error} onChange={onChange} />;
}
