const statusDeAgenda = ['SOLICITADA', 'CONFIRMADA', 'REAGENDADA'];

function mensagemDeConflito(banca, banco) {
  const tcc = banco.tccs.find((registro) => registro.id === banca.tccId);
  const periodo = tcc && banco.periodos.find((registro) => registro.id === tcc.periodoId);
  const inicio = new Date(banca.dataHoraInicio);
  if (!periodo || Number.isNaN(inicio.getTime())) return 'Confira o período e o horário da banca.';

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

function erroAoExcluir(recurso, id, banco) {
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
    if (req.method === 'POST' && banco.bancas.some((banca) => banca.tccId === dados.tccId && banca.status !== 'CANCELADA')) {
      mensagem = 'Este TCC já tem uma banca ativa.';
    } else if (statusDeAgenda.includes(dados.status)) {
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

const colecoes = ['bancas', 'membrosBanca', 'tccs', 'salas', 'periodos', 'professores'];
let fila = Promise.resolve();

module.exports = function validarBancas(req, res, next) {
  const [, recurso] = req.path.split('/');
  if (!colecoes.includes(recurso) || !['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)) {
    return next();
  }

  // A próxima requisição valida os dados depois que esta gravação termina.
  fila = fila.then(() => new Promise((liberar) => {
    if (res.destroyed) {
      liberar();
      return;
    }
    res.once('finish', liberar);
    res.once('close', liberar);
    try {
      aplicarRegras(req, res, next);
    } catch (erro) {
      next(erro);
    }
  }));
};
