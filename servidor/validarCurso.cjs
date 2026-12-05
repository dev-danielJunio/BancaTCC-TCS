module.exports = function validarCurso(req, res, next) {
  const banco = req.app.db.getState();
  const id = Number(req.params.id);
  const atual = req.method === 'PATCH' ? banco.cursos.find((curso) => curso.id === id) : undefined;
  if (req.method === 'PATCH' && !atual) {
    return res.status(404).json({ mensagem: 'Curso não encontrado.' });
  }

  const dados = { ...atual, ...req.body };
  if (!atual || Object.hasOwn(req.body ?? {}, 'coordenadorId')) {
    const coordenador = banco.usuarios.find((usuario) => usuario.id === dados.coordenadorId);
    if (!coordenador?.ativo || coordenador.perfil !== 'COORDENADOR') {
      return res.status(400).json({ mensagem: 'Selecione um coordenador válido para o curso.' });
    }
  }
  if (typeof dados.nome !== 'string' || !dados.nome.trim() || typeof dados.codigo !== 'string' || !dados.codigo.trim()) {
    return res.status(400).json({ mensagem: 'Informe o nome e o código do curso.' });
  }
  const codigo = dados.codigo.trim().toLowerCase();
  const repetido = banco.cursos.some((curso) =>
    curso.id !== atual?.id && typeof curso.codigo === 'string' && curso.codigo.trim().toLowerCase() === codigo);
  if (repetido) return res.status(409).json({ mensagem: 'Este código de curso já está cadastrado.' });
  return next();
};
