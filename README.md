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

- Interface em abas: Visão geral, Estudar, Tarefas, Matérias e Histórico
- Cadastro de matérias, com o tempo total de cada uma
- Cronômetro, que continua contando se a página for recarregada
- Registro manual de sessões de estudo
- Tempo de hoje, da semana (começando na segunda) e total
- Meta semanal em horas
- Visão geral: hoje, semana comparada à meta, sequência de dias e tarefas pendentes
- Gráfico dos últimos 7 dias e progresso de cada matéria na semana
- Tarefas com prazo opcional e lista dos próximos prazos
- Histórico de sessões
- Exportação e importação de backup em JSON

## Onde os dados ficam

Os dados são salvos no `localStorage` do navegador. Não há servidor nem login.

- Outro navegador ou computador não enxerga os mesmos dados.
- Limpar os dados de navegação apaga os registros.
- Use **Exportar dados** de vez em quando para guardar um backup.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | Estrutura da página |
| `style.css` | Aparência |
| `app.js` | Comportamento e salvamento dos dados |
