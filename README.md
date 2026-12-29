# Controle de Estudos

Aplicação web para organizar a rotina de estudos, pensada para estudantes de Engenharia de Computação que querem manter a disciplina ao longo do ano.

**[Acessar o app](https://liviaksena.github.io/app_study-tracker/)**

## Funcionalidades

- **Matérias e conteúdos:** organização por bimestre, para matérias anuais ou semestrais
- **Plano de estudo:** distribuição dos conteúdos até a data da prova
- **Rotina:** semana editável, sugestão automática e calendário mensal
- **Foco:** cronômetro livre e Pomodoro
- **Tarefas e provas:** prazos e lembretes na visão geral
- **Notas:** média por matéria e pontos que faltam para a aprovação direta (média 7)
- **Acompanhamento:** meta semanal, sequência de dias e gráfico dos últimos 7 dias
- **Tutorial:** boas-vindas com dados de exemplo na primeira visita
- **Importação:** matérias, conteúdos e provas a partir de um arquivo CSV, com instruções e skill para gerá-lo com IA
- **Calendário:** exporta provas, tarefas e rotina semanal em `.ics` (Google Agenda, Outlook, Apple)
- **Backup:** baixar os dados em um arquivo e restaurar depois
- **Personalização:** blocos da tela reorganizáveis, modo claro e escuro, paletas, fontes, tamanho do texto, fundo e idioma (português ou inglês)

## Tecnologias

HTML, CSS e JavaScript puros, sem frameworks, dependências ou etapa de build.

## Como executar

```bash
git clone https://github.com/liviaksena/app_study-tracker.git
```

Abra o arquivo `index.html` no navegador.

## Armazenamento dos dados

Os dados ficam no `localStorage` do navegador, sem servidor nem login. Eles não são sincronizados entre dispositivos, e limpar os dados de navegação os apaga. Para guardar uma cópia ou levar os dados a outro aparelho, use o backup em **Configurações**.

## Estrutura

| Arquivo | Responsabilidade |
|---|---|
| `index.html` | Estrutura da página |
| `style.css` | Aparência |
| `app.js` | Comportamento e armazenamento |
