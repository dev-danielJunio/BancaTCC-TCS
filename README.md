# BancaTCC

Fiz este projeto para a N2 de Tecnologia de Construção de Software. A ideia é organizar o envio do PDF do TCC, o agendamento da banca e as avaliações. Usei React, TypeScript, Bootstrap 5 e JSON Server.

**Integrante** Daniel Junio

## Como rodar

Rode `npm install`. Depois, use `npm run api` e `npm run dev` em terminais separados. No PowerShell, você também pode usar `npm.cmd`.

Com Docker, rode `docker compose up --build` com as portas 5173 e 3001 livres. A aplicação abre em [localhost:5173](http://localhost:5173/).

Com o banco vazio ou apagado, a API recria as coleções vazias. A tela **Primeiro acesso** permite criar a conta de coordenador.

## Contas de teste

Todas usam a senha `123`.

| Perfil | E-mail |
| --- | --- |
| Aluno | `aluno@exemplo.test` |
| Professor | `professor@exemplo.test` |
| Coordenador | `coordenador@exemplo.test` |

As contas `livia@exemplo.test` e `renato@exemplo.test` também servem para testar as avaliações da banca.

## O que funciona

- RF01–RF04 — Login e cadastros de salas, períodos e professores.
- RF05–RF09 — Cadastro de TCC, envio de PDF, histórico e revisão pelo orientador.
- RF10–RF12 — Solicitação e agenda de bancas, com verificação de conflito de sala.
- RF13–RF14 — Avaliações, média e resultado da banca.

Os bônus RF15–RF18 ficam pendentes.
