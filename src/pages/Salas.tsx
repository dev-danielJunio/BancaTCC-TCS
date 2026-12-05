import type { Sala } from '../models/Sala';
import { salaService } from '../services/salaService';
import Cadastro from './cadastros/Cadastro';
import FormularioSala from './salas/FormularioSala';

const colunas = [
  { chave: 'nome', titulo: 'Nome', render: (sala: Sala) => sala.nome },
  { chave: 'bloco', titulo: 'Bloco', render: (sala: Sala) => sala.bloco },
  { chave: 'capacidade', titulo: 'Capacidade', render: (sala: Sala) => sala.capacidade },
  { chave: 'projetor', titulo: 'Projetor', render: (sala: Sala) => sala.possui_projetor ? 'Sim' : 'Não' },
];

export default function Salas() {
  return (
    <Cadastro
      titulo="Salas"
      entidade="sala"
      artigo="a"
      servico={salaService}
      colunas={colunas}
      identificar={(sala) => sala.nome}
      renderFormulario={({ registro, registros: _registros, ...props }) => (
        <FormularioSala {...props} sala={registro} />
      )}
    />
  );
}
