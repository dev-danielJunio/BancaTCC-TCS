import { useCallback, useState } from 'react';
import type { Professor, TitulacaoProfessor } from '../models/Professor';
import { professorService } from '../services/professorService';
import { listarContasProfessor } from '../services/usuarioService';
import type { ContaProfessor } from '../services/usuarioService';
import Cadastro from './cadastros/Cadastro';
import FormularioProfessor from './professores/FormularioProfessor';
import NovaContaProfessor from './professores/NovaContaProfessor';

const titulacoes: Record<TitulacaoProfessor, string> = {
  ESPECIALISTA: 'Especialista',
  MESTRE: 'Mestre',
  DOUTOR: 'Doutor',
};

export default function Professores() {
  const [contas, setContas] = useState<ContaProfessor[]>([]);

  const carregar = useCallback(async () => {
    const [professores, contasProfessor] = await Promise.all([
      professorService.listar(),
      listarContasProfessor(),
    ]);
    setContas(contasProfessor);
    return professores;
  }, []);

  function atualizarConta(conta: ContaProfessor) {
    setContas((atuais) => atuais.some((item) => item.id === conta.id)
      ? atuais.map((item) => item.id === conta.id ? conta : item)
      : [...atuais, conta]);
  }

  const identificar = (professor: Professor) =>
    contas.find((conta) => conta.id === professor.usuarioId)?.nome ?? `SIAPE ${professor.siape}`;

  const colunas = [
    { chave: 'nome', titulo: 'Nome', render: identificar },
    { chave: 'siape', titulo: 'SIAPE', render: (professor: Professor) => professor.siape },
    { chave: 'titulacao', titulo: 'Titulação', render: (professor: Professor) => titulacoes[professor.titulacao] },
    { chave: 'area', titulo: 'Área de atuação', render: (professor: Professor) => professor.area_atuacao },
    { chave: 'externo', titulo: 'Vínculo', render: (professor: Professor) => professor.externo ? 'Externo' : 'Interno' },
    { chave: 'instituicao', titulo: 'Instituição de origem', render: (professor: Professor) => professor.instituicao_origem || '—' },
  ];

  return (
    <Cadastro
      titulo="Professores"
      entidade="professor"
      artigo="o"
      servico={professorService}
      carregar={carregar}
      acoes={<NovaContaProfessor onSaved={atualizarConta} />}
      renderAcoes={(professor) => {
        const conta = contas.find((item) => item.id === professor.usuarioId);
        return conta && <NovaContaProfessor conta={conta} onSaved={atualizarConta} />;
      }}
      colunas={colunas}
      identificar={identificar}
      renderFormulario={(props) => <FormularioProfessor {...props} contas={contas} />}
    />
  );
}
