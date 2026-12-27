# Controle de Estudos

App simples para acompanhar o tempo de estudo, direto no navegador.
Feito apenas com HTML, CSS e JavaScript, sem frameworks e sem instalar nada.

## Como usar

1. Baixe o projeto (botão **Code > Download ZIP** no GitHub, depois extraia) ou clone:

   ```
   git clone https://github.com/liviaksena/app_study-tracker.git
   ```

2. Abra o arquivo `index.html` no navegador.

## Funcionalidades

- Modo claro e escuro, escolhido no botão ☀️/🌙
- 5 paletas de cores e 5 fontes, escolhidas em Configurações
- Modo Pomodoro na aba Foco: 25 minutos de estudo e 5 de pausa
- Botão para carregar (e depois remover) dados de exemplo
- Idioma em português (BR) ou inglês, escolhido no botão 🌐
- Interface em abas: Visão geral, Foco, Rotina, Matérias, Provas e notas, e Configurações
- Cadastro e edição de matérias, com o tempo total de cada uma
- Conteúdos dentro de cada matéria, separados em 4 bimestres, com progresso do bimestre e do ano
- Matérias anuais ou semestrais, e notas por bimestre com média e quanto falta para passar direto (média 7)
- Data da prova por bimestre, com plano de estudo dos conteúdos até a véspera
- Calendário mensal com provas, tarefas, conteúdos planejados e dias estudados
- Saudação conforme o horário e guia de primeiros passos
- Lembretes gentis sobre tarefas, provas e o próximo bloco, e a rotina de hoje na visão geral
- Rotina semanal editável, com sugestão automática e dias de descanso que não zeram a sequência
- Cronômetro, que continua contando se a página for recarregada
- Tempo de hoje e da semana (começando na segunda)
- Meta semanal em horas
- Visão geral: hoje, semana comparada à meta, sequência de dias e tarefas pendentes
- Gráfico dos últimos 7 dias e progresso de cada matéria na semana
- Tarefas com prazo opcional, provas com data e lista dos próximos prazos

## Onde os dados ficam

Os dados são salvos no `localStorage` do navegador. Não há servidor nem login.

- Outro navegador ou computador não enxerga os mesmos dados.
- Limpar os dados de navegação apaga os registros.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | Estrutura da página |
| `style.css` | Aparência |
| `app.js` | Comportamento e salvamento dos dados |
