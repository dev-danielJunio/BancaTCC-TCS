const { resolve } = require('node:path');
const jsonServer = require('json-server');
const { carregarBanco } = require('./banco.cjs');
const cadastrarAluno = require('./cadastrarAluno.cjs');
const excluirAluno = require('./excluirAluno.cjs');
const cadastrarProfessor = require('./cadastrarProfessor.cjs');
const validarBancas = require('./validarBancas.cjs');
const fluxoBanca = require('./fluxoBanca.cjs');
const validarCurso = require('./validarCurso.cjs');
const { validarEdicaoAluno, editarContaAluno } = require('./dadosAluno.cjs');

const arquivo = resolve(process.env.BANCATCC_DB || 'db.json');
const host = process.env.BANCATCC_HOST || 'localhost';
const porta = Number(process.env.BANCATCC_PORT || 3001);
const app = jsonServer.create();
let router;
let fila = Promise.resolve();

function sincronizarBanco() {
  const dados = carregarBanco(arquivo);
  if (!router) router = jsonServer.router(arquivo);
  router.db.setState(dados);
  app.db = router.db;
}

try {
  sincronizarBanco();
} catch {
  console.warn('Confira o conteúdo do db.json. A API vai tentar ler o arquivo novamente ao receber uma requisição.');
}

app.use(jsonServer.defaults({ bodyParser: true }));

// Cada requisição lê o estado atual do arquivo antes de usar o JSON Server.
app.use((req, res, next) => {
  fila = fila.then(() => new Promise((liberar) => {
    if (res.destroyed) {
      liberar();
      return;
    }
    res.once('finish', liberar);
    res.once('close', liberar);
    try {
      sincronizarBanco();
    } catch {
      res.status(503).json({ mensagem: 'Confira se o db.json contém um JSON válido.' });
      return;
    }
    next();
  }));
});

app.post('/primeiro-acesso', (req, res) => {
  const usuarios = app.db.get('usuarios');
  if (usuarios.value().length > 0) {
    res.status(409).json({ mensagem: 'O primeiro acesso já foi configurado.' });
    return;
  }

  const nome = typeof req.body?.nome === 'string' ? req.body.nome.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const senha = typeof req.body?.senha === 'string' ? req.body.senha : '';
  if (!nome || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !senha.trim()) {
    res.status(400).json({ mensagem: 'Informe nome, e-mail válido e senha.' });
    return;
  }

  const usuario = { id: 1, nome, email, senha, perfil: 'COORDENADOR', ativo: true, criado_em: new Date().toISOString() };
  usuarios.push(usuario).write();
  res.status(201).json({ id: usuario.id, nome, perfil: usuario.perfil });
});

app.post('/cadastro-aluno', (req, res) => cadastrarAluno(req, res, arquivo));
app.delete('/alunos/:id', (req, res) => excluirAluno(req, res, arquivo));
app.patch('/alunos/:id', validarEdicaoAluno);
app.patch('/contas-aluno/:id', (req, res) => editarContaAluno(req, res, arquivo));
app.post('/cadastro-professor', (req, res) => cadastrarProfessor(req, res, arquivo));

app.post('/cursos', validarCurso);
app.patch('/cursos/:id', validarCurso);

app.post('/solicitar-banca', (req, res) => fluxoBanca.solicitar(req, res, arquivo));
app.patch('/gerenciar-banca/:id', (req, res) => fluxoBanca.gerenciar(req, res, arquivo));
app.post('/avaliar-banca', (req, res) => fluxoBanca.avaliar(req, res, arquivo));

app.use(validarBancas);
app.use((req, res, next) => router(req, res, next));

app.listen(porta, host, () => {
  console.log('API do BancaTCC em http://' + host + ':' + porta);
});
