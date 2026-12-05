# BancaTCC

Fiz este projeto para a N2 de Tecnologia de Construção de Software. A ideia é organizar o envio do PDF do TCC, o agendamento da banca e as avaliações. Usei React, TypeScript, Bootstrap 5 e JSON Server.

**Integrante** Daniel Junio

## Como rodar

Rode `npm install`. Depois, use `npm run api` e `npm run dev` em terminais separados. No PowerShell, você também pode usar `npm.cmd`.

Com Docker, rode `docker compose up --build` com as portas 5173 e 3001 livres. A aplicação abre em [localhost:5173](http://localhost:5173/).

Com o banco vazio ou apagado, a API recria as coleções vazias. Na tela **Primeiro acesso**, crie o coordenador. Em **Cursos**, cadastre um curso. Depois, em **Alunos**, crie a conta do aluno.

Depois da configuração inicial, a tela de login também permite criar contas de aluno e professor. Para cadastrar um aluno, já precisa existir um curso.

## Contas de teste

Todas usam a senha `123`.

| Perfil | E-mail |
| --- | --- |
| Coordenadora (Helena) | `coordenador@exemplo.test` |
| Professor (Carlos) | `professor@exemplo.test` |
| Professora (Lívia) | `livia@exemplo.test` |
| Professor (Renato) | `renato@exemplo.test` |

## Roteiro de teste

1. **Configuração.** Entre como Helena. Em **Cursos → Novo curso**, crie um curso. Em **Salas**, cadastre uma sala. Em **Períodos letivos**, crie um período cuja janela cubra o dia da defesa.
2. **Cadastro.** Saia e abra **Fazer cadastro → Aluno**. Crie um aluno no curso de teste. Em **Fazer cadastro → Professor**, crie o quarto professor, que pode ser usado como suplente. Use e-mails e identificadores diferentes em cada cadastro.
3. **TCC e PDF.** Entre como aluno, crie um TCC com Carlos como orientador e envie um PDF do tipo **Pré-banca** em **PDF e versões**. Entre como Carlos e, em **Orientandos**, rejeite uma versão, se quiser testar a correção. Envie outra pré-banca como aluno e aprove-a como Carlos.
4. **Disponibilidade e solicitação.** Como aluno, selecione os quatro professores, a sala e a duração. Na grade, escolha um horário livre. Um professor sem intervalos cadastrados está livre quando não participa de outra banca. Para testar o bloqueio por disponibilidade, cadastre um intervalo em **Professor → Disponibilidade** e confira os horários em cinza fora dele.
5. **Agenda e conflito.** Como Helena, confirme a banca na agenda. Para testar colisões, prepare um segundo TCC apto e tente usar a mesma sala no mesmo horário. Em outra sala, incluir um professor já ocupado também desabilita o horário. Na agenda, teste reagendar para um horário livre ou cancelar e solicitar novamente.
6. **Avaliação.** A partir do horário da banca confirmada, registre as avaliações nas contas dos três titulares. A última avaliação fecha a média. Consulte o resultado em **Minhas bancas → Ver detalhes** e em **Meus TCCs** na conta do aluno.

Em **Cursos** e **Alunos**, a coluna **Ações** permite editar ou excluir os cadastros. Em **Alunos**, **Editar conta** ajusta o acesso. No menu do aluno, **Meu TCC / PDF** e **Solicitar banca** ficam em telas próprias.

## O que funciona

- RF01–RF04 — Login e cadastros de salas, períodos e professores.
- RF05–RF09 — Cadastro de TCC, envio de PDF, histórico e revisão pelo orientador.
- RF10–RF12 — Solicitação e agenda de bancas, com verificação de conflito de sala.
- RF13–RF14 — Avaliações, média e resultado da banca.

Também implementei o RF15. Cada professor cadastra sua disponibilidade no menu, e o aluno vê os horários em que os membros e a sala estão livres.
