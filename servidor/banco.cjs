const { mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { dirname } = require('node:path');

const colecoes = [
  'usuarios', 'cursos', 'alunos', 'professores', 'periodos', 'tccs', 'arquivos',
  'salas', 'disponibilidades', 'bancas', 'membrosBanca', 'avaliacoes', 'atas', 'notificacoes',
];

function lerArquivo(arquivo) {
  try {
    return readFileSync(arquivo, 'utf8').trim();
  } catch (erro) {
    if (erro.code === 'ENOENT') return '';
    throw erro;
  }
}

function carregarBanco(arquivo) {
  const texto = lerArquivo(arquivo);
  const dados = texto ? JSON.parse(texto) : {};
  const banco = dados === null || (Array.isArray(dados) && dados.length === 0) ? {} : dados;
  if (typeof banco !== 'object' || Array.isArray(banco)) {
    throw new SyntaxError('O banco deve ser um objeto com coleções.');
  }

  let precisaSalvar = false;
  for (const colecao of colecoes) {
    if (!Object.hasOwn(banco, colecao)) {
      banco[colecao] = [];
      precisaSalvar = true;
    } else if (!Array.isArray(banco[colecao])) {
      throw new SyntaxError('A coleção ' + colecao + ' deve ser uma lista.');
    }
  }

  if (precisaSalvar) {
    mkdirSync(dirname(arquivo), { recursive: true });
    writeFileSync(arquivo, JSON.stringify(banco, null, 2) + '\n');
  }
  return banco;
}

module.exports = carregarBanco;
