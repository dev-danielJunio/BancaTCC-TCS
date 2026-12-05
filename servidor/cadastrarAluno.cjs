const { salvarBanco } = require('./banco.cjs');
const { erroNosDadosDoAluno } = require('./dadosAluno.cjs');

module.exports = function cadastrarAluno(req, res, arquivo) {
  const { nome, email, senha, matricula, cursoId } = req.body ?? {};
  const campos = [nome, email, senha, matricula];
  if (!campos.every((campo) => typeof campo === 'string' && campo.trim()) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      !Number.isSafeInteger(cursoId) || cursoId < 1) {
    return res.status(400).json({ mensagem: 'Informe nome, e-mail válido, senha, matrícula e curso.' });
  }

  const db = req.app.db;
  const banco = db.getState();
  const emailNormalizado = email.trim().toLowerCase();
  const matriculaNormalizada = matricula.trim();
  const erro = erroNosDadosDoAluno(banco, matriculaNormalizada, cursoId);
  if (erro) return res.status(erro.status).json({ mensagem: erro.mensagem });
  if (banco.usuarios.some((usuario) => typeof usuario?.email === 'string' &&
      usuario.email.trim().toLowerCase() === emailNormalizado)) {
    return res.status(409).json({ mensagem: 'Este e-mail já está cadastrado.' });
  }

  const usuario = {
    id: db.get('usuarios').createId().value(),
    nome: nome.trim(),
    email: emailNormalizado,
    senha,
    perfil: 'ALUNO',
    ativo: true,
    criado_em: new Date().toISOString(),
  };
  const aluno = {
    id: db.get('alunos').createId().value(),
    usuarioId: usuario.id,
    cursoId,
    matricula: matriculaNormalizada,
  };
  const atualizado = {
    ...banco,
    usuarios: [...banco.usuarios, usuario],
    alunos: [...banco.alunos, aluno],
  };
  try {
    salvarBanco(arquivo, atualizado);
  } catch {
    return res.status(503).json({ mensagem: 'Não foi possível salvar o cadastro do aluno.' });
  }
  db.setState(atualizado);
  return res.status(201).json({ ...aluno, nome: usuario.nome, email: usuario.email });
};
