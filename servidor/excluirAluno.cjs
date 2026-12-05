const { salvarBanco } = require('./banco.cjs');

module.exports = function excluirAluno(req, res, arquivo) {
  const id = Number(req.params.id);
  const db = req.app.db;
  const banco = db.getState();
  const aluno = banco.alunos.find((item) => item.id === id);
  if (!aluno) return res.status(404).json({ mensagem: 'Aluno não encontrado.' });

  if (banco.tccs.some((tcc) => tcc.alunoId === id)) {
    return res.status(409).json({ mensagem: 'Este aluno está vinculado a um TCC.' });
  }

  const alunos = banco.alunos.filter((item) => item.id !== id);
  const conta = banco.usuarios.find((item) => item.id === aluno.usuarioId && item.perfil === 'ALUNO');
  const contaCompartilhada = alunos.some((item) => item.usuarioId === aluno.usuarioId);
  const removerConta = conta && !contaCompartilhada;
  if (removerConta && banco.arquivos.some((item) => item.enviadoPorId === conta.id)) {
    return res.status(409).json({ mensagem: 'A conta do aluno está vinculada a um PDF enviado.' });
  }

  const atualizado = { ...banco, alunos };
  if (removerConta) {
    atualizado.usuarios = banco.usuarios.filter((item) => item.id !== conta.id);
    atualizado.notificacoes = banco.notificacoes.filter((item) => item.usuarioId !== conta.id);
  }

  try {
    salvarBanco(arquivo, atualizado);
    db.setState(atualizado);
    return res.json({});
  } catch {
    return res.status(503).json({ mensagem: 'Não foi possível excluir o aluno. Tente novamente.' });
  }
};
