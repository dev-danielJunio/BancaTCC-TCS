const { salvarBanco } = require('./banco.cjs');

function erroNosDadosDoAluno(banco, matricula, cursoId, alunoId) {
  if (!banco.cursos.some((curso) => curso?.id === cursoId)) {
    return { status: 404, mensagem: 'O curso selecionado não está cadastrado.' };
  }
  if (banco.alunos.some((aluno) => aluno?.id !== alunoId &&
      typeof aluno?.matricula === 'string' && aluno.matricula.trim() === matricula)) {
    return { status: 409, mensagem: 'Esta matrícula já está cadastrada.' };
  }
  return null;
}

function validarEdicaoAluno(req, res, next) {
  const banco = req.app.db.getState();
  const atual = banco.alunos.find((item) => item.id === Number(req.params.id));
  if (!atual) return res.status(404).json({ mensagem: 'Aluno não encontrado.' });

  const { matricula, cursoId } = { ...atual, ...req.body };
  if (typeof matricula !== 'string' || !matricula.trim() || !Number.isSafeInteger(cursoId) || cursoId < 1) {
    return res.status(400).json({ mensagem: 'Informe a matrícula e o curso.' });
  }
  const erro = erroNosDadosDoAluno(banco, matricula.trim(), cursoId, atual.id);
  if (erro) return res.status(erro.status).json({ mensagem: erro.mensagem });
  req.body = { matricula: matricula.trim(), cursoId };
  return next();
}

function editarContaAluno(req, res, arquivo) {
  const db = req.app.db;
  const banco = db.getState();
  const { nome, email, senha } = req.body ?? {};
  const conta = banco.usuarios.find((item) => item.id === Number(req.params.id) && item.perfil === 'ALUNO');
  if (!conta) return res.status(404).json({ mensagem: 'Conta de aluno não encontrada.' });
  if (typeof nome !== 'string' || !nome.trim() || typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || (senha !== undefined && typeof senha !== 'string')) {
    return res.status(400).json({ mensagem: 'Informe nome e e-mail válidos.' });
  }
  const emailNormalizado = email.trim().toLowerCase();
  if (banco.usuarios.some((usuario) => usuario.id !== conta.id && typeof usuario.email === 'string' &&
      usuario.email.trim().toLowerCase() === emailNormalizado)) {
    return res.status(409).json({ mensagem: 'Este e-mail já está cadastrado.' });
  }

  const atualizada = { ...conta, nome: nome.trim(), email: emailNormalizado };
  if (senha) atualizada.senha = senha;
  const atualizado = {
    ...banco,
    usuarios: banco.usuarios.map((usuario) => usuario.id === conta.id ? atualizada : usuario),
  };
  try {
    salvarBanco(arquivo, atualizado);
    db.setState(atualizado);
    return res.json({ id: atualizada.id, nome: atualizada.nome, email: atualizada.email });
  } catch {
    return res.status(503).json({ mensagem: 'Não foi possível atualizar a conta do aluno.' });
  }
}

module.exports = { erroNosDadosDoAluno, validarEdicaoAluno, editarContaAluno };
