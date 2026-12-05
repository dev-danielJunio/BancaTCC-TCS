const { salvarBanco } = require('./banco.cjs');
const { conflitoDeProfessor, erroDaSolicitacao, mensagemDeConflito } = require('./validarBancas.cjs');

function gravar(res, arquivo, db, banco, resposta, status = 200) {
  try {
    salvarBanco(arquivo, banco);
    db.setState(banco);
    return res.status(status).json(resposta);
  } catch {
    return res.status(503).json({ mensagem: 'Não foi possível salvar. Tente novamente.' });
  }
}

function solicitar(req, res, arquivo) {
  const { dados, membros } = req.body ?? {};
  const db = req.app.db;
  const banco = db.getState();
  if (!dados || !Array.isArray(membros)) {
    return res.status(400).json({ mensagem: 'Informe os dados da banca e os membros.' });
  }
  const banca = { ...dados, id: db.get('bancas').createId().value(), status: 'SOLICITADA' };
  const mensagem = erroDaSolicitacao(banca, banco) || mensagemDeConflito(banca, banco);
  if (mensagem) return res.status(409).json({ mensagem });

  const papeis = ['PRESIDENTE', 'AVALIADOR', 'AVALIADOR', 'SUPLENTE'];
  const professores = membros.map((membro) => membro?.professorId);
  if (membros.length !== papeis.length || new Set(professores).size !== papeis.length ||
      !membros.every((membro, indice) => membro?.papel === papeis[indice]) ||
      !professores.every((id) => banco.professores.some((professor) => professor.id === id))) {
    return res.status(400).json({ mensagem: 'Escolha quatro professores diferentes para os papéis da banca.' });
  }

  const conflito = conflitoDeProfessor(banca, professores, banco);
  if (conflito) return res.status(409).json({ mensagem: conflito });

  const primeiroId = db.get('membrosBanca').createId().value();
  const participacoes = membros.map(({ professorId, papel }, indice) => ({
    id: primeiroId + indice, bancaId: banca.id, professorId, papel, status_convite: 'PENDENTE',
  }));
  return gravar(res, arquivo, db, {
    ...banco, bancas: [...banco.bancas, banca], membrosBanca: [...banco.membrosBanca, ...participacoes],
  }, banca, 201);
}

function gerenciar(req, res, arquivo) {
  const db = req.app.db;
  const banco = db.getState();
  const original = banco.bancas.find((banca) => banca.id === Number(req.params.id));
  if (!original) return res.status(404).json({ mensagem: 'Banca não encontrada.' });
  const { status, horario } = req.body ?? {};
  if (!['CONFIRMADA', 'REAGENDADA', 'CANCELADA'].includes(status) ||
      original.status === 'REALIZADA' || original.status === 'CANCELADA') {
    return res.status(409).json({ mensagem: 'Não é possível mudar a situação dessa banca.' });
  }
  const { modalidade, salaId, linkRemoto, dataHoraInicio, duracaoMinutos } = horario ?? original;
  const banca = { ...original, modalidade, salaId, linkRemoto, dataHoraInicio, duracaoMinutos, status };
  const tcc = banco.tccs.find((item) => item.id === banca.tccId);
  if (!tcc) return res.status(409).json({ mensagem: 'O TCC da banca não foi encontrado.' });
  if (status !== 'CANCELADA') {
    const professores = banco.membrosBanca.filter((item) => item.bancaId === banca.id).map((item) => item.professorId);
    const mensagem = mensagemDeConflito(banca, banco) ||
      (status === 'REAGENDADA' ? conflitoDeProfessor(banca, professores, banco) : '');
    if (mensagem) return res.status(409).json({ mensagem });
  }
  const statusTcc = status === 'CANCELADA' ? 'APTO_BANCA' : 'AGENDADO';
  return gravar(res, arquivo, db, {
    ...banco,
    bancas: banco.bancas.map((item) => item.id === banca.id ? banca : item),
    tccs: banco.tccs.map((item) => item.id === tcc.id ? { ...item, status: statusTcc } : item),
  }, banca);
}

function calcularResultado(membros, avaliacoes) {
  const titulares = membros.filter((membro) => membro.papel !== 'SUPLENTE');
  if (!titulares.length) return null;
  const notas = titulares.map((membro) => avaliacoes.find((item) => item.membroBancaId === membro.id));
  if (notas.some((item) => !item)) return null;

  const soma = notas.reduce((total, item) => total + Math.round(item.nota * 100), 0);
  const media = soma / (100 * titulares.length);
  const correcoes = avaliacoes.some((item) => item.exige_correcoes);
  let resultado = 'APROVADO';
  if (soma < 600 * titulares.length) resultado = 'REPROVADO';
  else if (correcoes) resultado = 'APROVADO_COM_RESSALVAS';
  return { notaFinal: media, resultado };
}

function avaliacaoValida(nota, parecer) {
  return Number.isFinite(nota) && nota >= 0 && nota <= 10 &&
    Math.abs(nota - Math.round(nota * 100) / 100) <= 1e-8 && typeof parecer === 'string' && parecer.trim();
}

function avaliar(req, res, arquivo) {
  const { usuarioId, membroBancaId, nota, parecer, exige_correcoes } = req.body ?? {};
  if (!avaliacaoValida(nota, parecer)) {
    return res.status(400).json({ mensagem: 'Informe uma nota de 0 a 10 e o parecer.' });
  }
  const db = req.app.db;
  const banco = db.getState();
  const membro = banco.membrosBanca.find((item) => item.id === membroBancaId);
  const professor = banco.professores.find((item) => item.id === membro?.professorId);
  if (!professor || professor.usuarioId !== usuarioId) {
    return res.status(403).json({ mensagem: 'A avaliação cabe ao professor que participa da banca.' });
  }
  const original = banco.bancas.find((item) => item.id === membro.bancaId);
  const tcc = banco.tccs.find((item) => item.id === original?.tccId);
  const confirmadaNoHorario = original?.status === 'CONFIRMADA' && Date.parse(original.dataHoraInicio) <= Date.now();
  if (!tcc || (!confirmadaNoHorario && original?.status !== 'REALIZADA')) {
    return res.status(409).json({ mensagem: 'A avaliação fica disponível a partir do horário da banca confirmada.' });
  }

  const anterior = banco.avaliacoes.find((item) => item.membroBancaId === membroBancaId);
  const avaliacao = {
    id: anterior?.id ?? db.get('avaliacoes').createId().value(),
    membroBancaId, nota, parecer: parecer.trim(), exige_correcoes: exige_correcoes === true,
    registrada_em: new Date().toISOString(),
  };
  const avaliacoes = [...banco.avaliacoes.filter((item) => item.membroBancaId !== membroBancaId), avaliacao];
  const membros = banco.membrosBanca.filter((item) => item.bancaId === original.id);
  const destaBanca = avaliacoes.filter((item) => membros.some((participante) => participante.id === item.membroBancaId));
  const resultado = calcularResultado(membros, destaBanca);
  if (!resultado) return gravar(res, arquivo, db, { ...banco, avaliacoes }, original);

  const banca = { ...original, ...resultado, status: 'REALIZADA' };
  return gravar(res, arquivo, db, {
    ...banco, avaliacoes,
    bancas: banco.bancas.map((item) => item.id === banca.id ? banca : item),
    tccs: banco.tccs.map((item) => item.id === tcc.id ? { ...item, status: banca.resultado } : item),
  }, banca);
}

module.exports = { solicitar, gerenciar, avaliar };
