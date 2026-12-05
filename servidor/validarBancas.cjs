const statusDeAgenda = ['SOLICITADA', 'CONFIRMADA', 'REAGENDADA'];

function mensagemDeConflito(banca, banco) {
  const tcc = banco.tccs.find((registro) => registro.id === banca.tccId);
  const periodo = tcc && banco.periodos.find((registro) => registro.id === tcc.periodoId);
  const inicio = new Date(banca.dataHoraInicio);
  if (!periodo || Number.isNaN(inicio.getTime()) ||
      !Number.isInteger(banca.duracaoMinutos) || banca.duracaoMinutos < 1) {
    return 'Confira o período e o horário da banca.';
  }

  const dia = inicio.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  if (dia < periodo.inicio_agendamento || dia > periodo.fim_agendamento) {
    return 'Escolha uma data dentro da janela de agendamento do período.';
  }
  if (banca.modalidade === 'REMOTA') return '';
  if (!banco.salas.some((sala) => sala.id === banca.salaId)) return 'Esta sala não está mais disponível.';

  const inicioEmMs = inicio.getTime();
  const fim = inicioEmMs + banca.duracaoMinutos * 60_000;
  const conflito = banco.bancas.some((outra) => {
    if (outra.id === banca.id || outra.salaId !== banca.salaId || outra.status === 'CANCELADA') return false;
    const outroInicio = new Date(outra.dataHoraInicio).getTime();
    const outroFim = outroInicio + outra.duracaoMinutos * 60_000;
    return inicioEmMs < outroFim && fim > outroInicio;
  });
  return conflito ? 'A sala já está ocupada nesse horário.' : '';
}

function conflitoDeProfessor(banca, professores, banco) {
  const inicio = Date.parse(banca.dataHoraInicio);
  const fim = inicio + banca.duracaoMinutos * 60_000;
  for (const professorId of professores) {
    const cadastrados = banco.disponibilidades.filter((item) => item.professorId === professorId);
    const disponivel = cadastrados.some((item) => Date.parse(item.inicio) <= inicio && Date.parse(item.fim) >= fim);
    if (cadastrados.length && !disponivel) return 'Um dos professores não possui disponibilidade para todo o horário escolhido.';
    const ocupado = banco.bancas.some((outra) => {
      if (outra.id === banca.id || outra.status === 'CANCELADA') return false;
      const participa = banco.membrosBanca.some((membro) =>
        membro.bancaId === outra.id && membro.professorId === professorId);
      const outroInicio = Date.parse(outra.dataHoraInicio);
      const outroFim = outroInicio + outra.duracaoMinutos * 60_000;
      return participa && inicio < outroFim && fim > outroInicio;
    });
    if (ocupado) return 'Um dos professores já participa de outra banca nesse horário.';
  }
  return '';
}

function erroDaSolicitacao(banca, banco) {
  const tcc = banco.tccs.find((item) => item.id === banca.tccId);
  if (tcc?.status !== 'APTO_BANCA') return 'O TCC precisa estar apto para a banca.';
  if (banco.bancas.some((item) => item.tccId === banca.tccId && item.status !== 'CANCELADA')) {
    return 'Este TCC já tem uma banca ativa.';
  }
  const pdf = banco.arquivos.find((item) => item.id === banca.arquivoAvaliadoId && item.tccId === tcc.id);
  if (pdf?.tipo !== 'PRE_BANCA' || pdf.status !== 'APROVADO_ORIENTADOR') {
    return 'É necessário um PDF pré-banca aprovado.';
  }
  return '';
}

function erroAoExcluir(recurso, id, banco) {
  if (recurso === 'cursos' && banco.alunos.some((aluno) => aluno.cursoId === id)) {
    return 'Este curso tem alunos vinculados.';
  }
  if (recurso === 'salas' && banco.bancas.some((banca) => banca.salaId === id)) {
    return 'Esta sala está vinculada a uma banca.';
  }
  if (recurso === 'periodos' && banco.tccs.some((tcc) => tcc.periodoId === id)) {
    return 'Este período está vinculado a um TCC.';
  }
  if (recurso === 'professores') {
    const possuiTcc = banco.tccs.some((tcc) => tcc.orientadorId === id || tcc.coorientadorId === id);
    const possuiBanca = banco.membrosBanca.some((membro) => membro.professorId === id);
    if (possuiTcc || possuiBanca) return 'Este professor está vinculado a um TCC ou a uma banca.';
  }
  return '';
}

function aplicarRegras(req, res, next) {
  const [, recurso, id] = req.path.split('/');

  const banco = req.app.db.getState();
  if (req.method === 'DELETE') {
    const mensagem = erroAoExcluir(recurso, Number(id), banco);
    return mensagem ? res.status(409).json({ mensagem }) : next();
  }
  let mensagem = '';

  if (recurso === 'bancas') {
    const atual = banco.bancas.find((banca) => banca.id === Number(id));
    const dados = { ...atual, ...req.body, id: atual?.id };
    if (req.method === 'POST') mensagem = erroDaSolicitacao(dados, banco);
    if (!mensagem && statusDeAgenda.includes(dados.status)) {
      mensagem = mensagemDeConflito(dados, banco);
    }
  }

  if (recurso === 'membrosBanca' && req.method === 'POST' &&
      !banco.professores.some((professor) => professor.id === req.body.professorId)) {
    mensagem = 'Um dos professores selecionados não está mais disponível.';
  }

  if (recurso === 'tccs' && req.method === 'PATCH' && req.body.status === 'APTO_BANCA' &&
      banco.bancas.some((banca) => banca.tccId === Number(id) && banca.status !== 'CANCELADA')) {
    mensagem = 'O TCC já tem uma banca ativa.';
  }

  if (mensagem) return res.status(409).json({ mensagem });
  return next();
}

const colecoes = ['bancas', 'membrosBanca', 'tccs', 'salas', 'periodos', 'professores', 'cursos'];
module.exports = function validarBancas(req, res, next) {
  const [, recurso] = req.path.split('/');
  if (!colecoes.includes(recurso) || !['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)) {
    return next();
  }
  return aplicarRegras(req, res, next);
};

module.exports.conflitoDeProfessor = conflitoDeProfessor;
module.exports.erroDaSolicitacao = erroDaSolicitacao;
module.exports.mensagemDeConflito = mensagemDeConflito;
