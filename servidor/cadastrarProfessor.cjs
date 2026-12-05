const { salvarBanco } = require('./banco.cjs');

const titulacoes = ['ESPECIALISTA', 'MESTRE', 'DOUTOR'];

module.exports = function cadastrarProfessor(req, res, arquivo) {
  const { nome, email, senha, siape, titulacao, area_atuacao, externo, instituicao_origem } = req.body ?? {};
  const campos = [nome, email, senha, siape, area_atuacao];
  if (!campos.every((campo) => typeof campo === 'string' && campo.trim()) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !titulacoes.includes(titulacao) ||
      typeof externo !== 'boolean') {
    return res.status(400).json({ mensagem: 'Informe nome, e-mail, senha, SIAPE, titulação e área de atuação.' });
  }
  if (externo && (typeof instituicao_origem !== 'string' || !instituicao_origem.trim())) {
    return res.status(400).json({ mensagem: 'Informe a instituição de origem do professor externo.' });
  }

  const db = req.app.db;
  const banco = db.getState();
  const emailNormalizado = email.trim().toLowerCase();
  const siapeNormalizado = siape.trim();
  if (!banco.usuarios.some((usuario) => usuario?.ativo && usuario.perfil === 'COORDENADOR')) {
    return res.status(409).json({ mensagem: 'Crie a conta do coordenador no primeiro acesso.' });
  }
  if (banco.usuarios.some((usuario) => typeof usuario?.email === 'string' &&
      usuario.email.trim().toLowerCase() === emailNormalizado)) {
    return res.status(409).json({ mensagem: 'Este e-mail já está cadastrado.' });
  }
  if (banco.professores.some((professor) => typeof professor?.siape === 'string' &&
      professor.siape.trim() === siapeNormalizado)) {
    return res.status(409).json({ mensagem: 'Este SIAPE já está cadastrado.' });
  }

  const usuario = {
    id: db.get('usuarios').createId().value(), nome: nome.trim(), email: emailNormalizado,
    senha, perfil: 'PROFESSOR', ativo: true, criado_em: new Date().toISOString(),
  };
  const professor = {
    id: db.get('professores').createId().value(), usuarioId: usuario.id, siape: siapeNormalizado,
    titulacao, area_atuacao: area_atuacao.trim(), externo,
    instituicao_origem: externo ? instituicao_origem.trim() : '',
  };
  const atualizado = {
    ...banco, usuarios: [...banco.usuarios, usuario], professores: [...banco.professores, professor],
  };

  try {
    salvarBanco(arquivo, atualizado);
  } catch {
    return res.status(503).json({ mensagem: 'Não foi possível salvar o cadastro do professor.' });
  }
  db.setState(atualizado);
  return res.status(201).json(professor);
};
