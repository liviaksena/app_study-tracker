// Nome usado para guardar os dados no navegador (localStorage)
const CHAVE_ARMAZENAMENTO = "controle-estudos";

// Duração das etapas do Pomodoro, em segundos
const SEGUNDOS_DE_FOCO = 25 * 60;
const SEGUNDOS_DE_PAUSA = 5 * 60;

// Fica true quando uma pausa termina, para mostrar o aviso na tela
let pausaTerminou = false;
// Quais matérias estão com os conteúdos abertos (não precisa ser salvo)
const materiasAbertas = new Set();
let sugestao = null; // rotina sugerida, esperando você confirmar
let materiaEmEdicao = ""; // matéria cujo nome está sendo editado
let nomeDigitado = ""; // guarda o que foi digitado caso a tela seja redesenhada
let materiaParaFocar = ""; // para continuar digitando depois de adicionar um conteúdo
let mesDoCalendario = 0; // 0 = mês atual, 1 = o próximo, -1 = o anterior
let diaEscolhido = ""; // dia aberto no calendário ("" = hoje)
const bimestresAbertos = new Map(); // grupos que você abriu ou fechou nesta visita
const bimestreDoFormulario = new Map(); // último bimestre escolhido em cada matéria
let audio = null; // usado para o aviso sonoro

// Atalho para buscar um elemento do HTML pelo id
const pegarElemento = (id) => document.getElementById(id);

// Todos os textos do app, nos dois idiomas. {assim} marca um valor que será preenchido
const TEXTOS = {
  "pt-BR": {
    titulo: 'Controle de Estudos',
    abas: 'Abas',
    visaoGeral: 'Visão geral',
    foco: 'Foco',
    materias: 'Matérias',
    tarefasEProvas: 'Tarefas e provas',
    hoje: 'Hoje',
    semana: 'Semana',
    progressoMeta: 'Progresso da meta semanal',
    sequencia: 'Sequência',
    pendencias: 'Pendências',
    ultimos7: 'Últimos 7 dias',
    materiasSemana: 'Matérias nesta semana',
    proximosPrazos: 'Próximos prazos',
    cronometro: 'Cronômetro',
    materiaCronometro: 'Matéria do cronômetro',
    tipo: 'Tipo',
    tarefa: 'Tarefa',
    prova: 'Prova',
    exTarefa: 'Ex.: Lista de exercícios',
    rotuloTitulo: 'Título',
    materia: 'Matéria',
    data: 'Data',
    adicionar: 'Adicionar',
    exMateria: 'Ex.: Matemática',
    metaSemanal: 'Meta semanal',
    horasPorSemana: 'Horas por semana',
    idioma: 'Idioma',
    opcoes: 'Opções',
    tema: 'Tema',
    modoClaro: 'Modo claro',
    modoEdicao: 'Modo edição',
    modoEscuro: 'Modo escuro',
    remover: 'Remover',
    metaTexto: '{porcentagem}% da meta de {meta}h',
    umDia: '1 dia',
    dias: '{dias} dias',
    semMateriaAcompanhar: 'Cadastre uma matéria na aba Matérias para acompanhar a semana.',
    atrasada: ' (atrasada)',
    semItens: 'Adicione sua primeira tarefa ou prova no formulário acima.',
    confirmarRemoverItem: 'Remover este item?',
    semPrazos: 'As tarefas e provas com data aparecem aqui.',
    pareCronometro: 'Pare o cronômetro antes de remover esta matéria.',
    confirmarRemoverMateria: 'Remover "{materia}", os conteúdos, os blocos e as notas dela? O tempo já estudado continua contando nos totais.',
    semMateria: 'Sem matéria',
    adicioneMateria: 'Adicione uma matéria',
    adicionePrimeiro: 'Adicione uma matéria primeiro.',
    pararSalvar: 'Parar e salvar',
    iniciar: 'Iniciar',
    sessaoCurta: 'Sessões com menos de 1 minuto não são salvas.',
    materiaExiste: 'Essa matéria já existe.',
    carregarExemplo: 'Carregar dados de exemplo',
    removerExemplo: 'Remover dados de exemplo',
    exemploMateria1: 'Cálculo',
    exemploMateria2: 'Algoritmos',
    exemploMateria3: 'Circuitos',
    exemploTarefa1: 'Lista de exercícios',
    exemploTarefa2: 'Prova de Cálculo',
    exemploTarefa3: 'Ler o capítulo 4',
    exemploTarefa4: 'Relatório do laboratório',
    modo: 'Modo do cronômetro',
    modoLivre: 'Cronômetro livre',
    modoPomodoro: 'Pomodoro (25 min + 5 de pausa)',
    faseFoco: 'Hora de focar',
    fasePausa: 'Pausa: levante, beba água e descanse os olhos',
    fimDaPausa: 'Pausa encerrada. Inicie o próximo foco quando quiser',
    pularPausa: 'Pular pausa',
    nadaAinda: 'Nada por aqui ainda',
    semMaterias: 'Cadastre sua primeira matéria no campo acima.',
    semEstudo: 'Comece um cronômetro na aba Foco e seu gráfico aparece aqui.',
    versaoNova: 'Há uma versão nova do app.',
    novidadesTitulo: 'Novidades',
    novidadeFundo: 'Escolha o fundo do app em Configurações.',
    novidadeOpcoes: 'Edição, tema e idioma agora ficam nos três pontinhos.',
    novidadeImportar: 'Em Matérias, importe um arquivo ou use uma IA para montá-lo.',
    novidadeExame: 'Provas e notas avisa se você ainda tem direito ao exame.',
    cliqueFechar: 'Clique para fechar',
    atualizar: 'Atualizar',
    conteudos: 'Conteúdos',
    progressoConteudos: '{feitos} de {total} conteúdos',
    semConteudos: 'Nenhum conteúdo ainda',
    dicaConteudos: 'Divida a matéria em partes pequenas, como "Capítulo 1".',
    exConteudo: 'Novo conteúdo',
    conteudoExiste: 'Esse conteúdo já existe nesta matéria.',
    confirmarRemoverConteudo: 'Remover o conteúdo "{titulo}"?',
    exemploConteudo1: 'Limites',
    exemploConteudo2: 'Derivadas',
    exemploConteudo3: 'Ordenação',
    exemploConteudo4: 'Lei de Ohm',
    rotina: 'Rotina',
    minhaSemana: 'Minha semana',
    novoBloco: 'Novo bloco',
    dia: 'Dia',
    minutos: 'Minutos',
    sugerirTitulo: 'Sugerir uma semana',
    diasDeEstudo: 'Em quais dias você quer estudar?',
    minutosPorDia: 'Minutos por dia',
    sugerir: 'Sugerir',
    avisoPrevia: 'Confira antes de usar. Isso substitui a rotina atual.',
    usarRotina: 'Usar esta rotina',
    cancelar: 'Cancelar',
    descanso: 'Dia de descanso. Aproveite!',
    cumprido: '✓ cumprido',
    hojeMarca: ' · hoje',
    escolhaUmDia: 'Escolha pelo menos um dia.',
    foraDaSemana: 'Ficaram de fora desta semana: {materias}',
    confirmarRemoverBloco: 'Remover este bloco?',
    dicaRotina: 'Monte sua semana abaixo, bloco a bloco ou com uma sugestão.',
    lembretes: 'Lembretes',
    rotinaDeHoje: 'Sua rotina de hoje',
    lembreteAtrasada: '"{titulo}" ficou para trás. Que tal retomar hoje?',
    lembreteHoje: '"{titulo}" é para hoje. Você consegue!',
    lembreteAmanha: '"{titulo}" é para amanhã. Que tal começar com 25 minutos?',
    lembreteDoisDias: '"{titulo}" é em 2 dias. Um pouco hoje já ajuda.',
    lembreteBloco: 'Próximo na sua rotina: {materia}, {minutos} min. Vamos começar?',
    verTarefa: 'Ver',
    comecar: 'Começar',
    dispensar: 'Agora não',
    semRotinaHoje: 'Monte sua semana na aba Rotina para saber o que estudar hoje.',
    bomDia: 'Bom dia! Iniciando o sistema, um passo de cada vez.',
    boaTarde: 'Boa tarde! Compilando mais um passo.',
    boaNoite: 'Boa noite! Um commit de estudo hoje já conta.',
    primeirosPassos: 'Primeiros passos',
    passoMaterias: 'Cadastre suas matérias',
    passoConteudos: 'Adicione os conteúdos',
    passoRotina: 'Monte sua rotina',
    feito: '✓ feito',
    ir: 'Ir',
    pular: 'Pular',
    editar: 'Editar',
    salvar: 'Salvar',
    nomeDaMateria: 'Nome da matéria',
    bimestre: 'Bimestre',
    bimestreAtual: 'Bimestre atual',
    nomeBimestre: '{n}º bimestre',
    semBimestre: 'Sem bimestre',
    progressoBimestre: '{bimestre}: {feitos} de {total}',
    progressoAno: 'Ano: {feitos} de {total}',
    notas: 'Notas',
    provasENotas: 'Provas e notas',
    provaEm: 'prova em {data}',
    configuracoes: 'Configurações',
    paletaDeCores: 'Paleta de cores',
    dicaPaleta: 'Escolha a cor do app. Ela vale no modo claro e no escuro.',
    paleta_lavanda: 'Lavanda',
    paleta_menta: 'Menta',
    paleta_azul: 'Azul',
    paleta_rosa: 'Rosa',
    paleta_pessego: 'Pêssego',
    paleta_amarelo: 'Amarelo',
    fonteDoApp: 'Fonte',
    dicaTamanho: 'Tamanho das letras.',
    tamanho_pequena: 'Pequena',
    tamanho_media: 'Média',
    tamanho_grande: 'Grande',
    tamanho_enorme: 'Muito grande',
    fundoDoApp: 'Fundo',
    dicaFundo: 'Escolha o desenho que fica atrás dos blocos.',
    fundo_liso: 'Liso',
    fundo_circuitos: 'Circuitos',
    fundo_pontos: 'Pontos',
    fundo_quadriculado: 'Quadriculado',
    fundo_engenharia: 'Engenharia',
    backup: 'Backup dos dados',
    importarArquivo: 'Importar de arquivo',
    tituloIA: 'Usar uma IA para preencher',
    dicaIA: 'Envie o plano de ensino a um assistente junto com estas instruções e importe o arquivo que ele gerar. Confira datas e conteúdos antes.',
    copiarPrompt: 'Copiar instruções',
    baixarSkill: 'Baixar skill do Claude',
    instrucoesCopiadas: 'Instruções copiadas. Cole no assistente junto com o seu material.',
    copieManualmente: 'Copie o texto abaixo:',
    ondeSkill: 'A skill vai na pasta .claude/skills/gerar-csv-estudos/ do seu usuário.',
    baixarModelo: 'Baixar modelo',
    dicaImportar: 'Traga matérias, conteúdos e provas de uma planilha CSV. Nada do que já existe é apagado.',
    csvSemColuna: 'Falta a coluna materia na primeira linha. Use o modelo.',
    csvLinha: 'Linha {linha}: {erro}',
    csvErroMateria: 'nome da matéria vazio ou com mais de 40 letras.',
    csvErroDuracao: 'duração deve ser anual, 1º semestre ou 2º semestre.',
    csvErroBimestre: 'bimestre faltando ou fora da duração da matéria.',
    csvErroConteudo: 'conteúdo com mais de 80 letras.',
    csvErroData: 'data inválida. Use dia/mês/ano.',
    csvNadaImportado: 'Nada foi importado. Corrija o arquivo:',
    csvNadaNovo: 'Tudo o que está no arquivo já existe no app.',
    csvConfirmar: 'Importar? Matérias novas: {materias}. Conteúdos: {conteudos}. Provas: {provas}.',
    editarTela: 'Organizar os blocos da tela',
    dicaEdicao: 'Arraste os blocos para onde quiser.',
    restaurarPadrao: 'Restaurar padrão',
    perguntaRestaurar: 'O que você quer restaurar?',
    dicaRestaurar: 'Só a organização volta ao original. Matérias, notas, cores e fonte continuam como estão.',
    soEstaPagina: 'Só esta página',
    todoOApp: 'Todo o app',
    concluir: 'Concluir',
    arrastar: 'Arrastar',
    moverAntes: 'Mover para cima',
    moverDepois: 'Mover para baixo',
    moverEsquerda: 'Deslizar para a esquerda',
    moverDireita: 'Deslizar para a direita',
    tour0Titulo: 'Que bom ter você aqui!',
    tour0Texto: 'Este app ajuda você a criar uma rotina de estudos, se organizar para as provas e não desanimar no caminho. Vamos dar uma volta rápida? Os dados que aparecem agora são só de exemplo.',
    tour1Titulo: 'Visão geral',
    tour1Texto: 'Aqui você vê os lembretes, a rotina de hoje, o tempo estudado e sua sequência de dias.',
    tour2Titulo: 'Foco',
    tour2Texto: 'Escolha a matéria e use o cronômetro livre ou o Pomodoro. O tempo entra nos seus gráficos.',
    tour3Titulo: 'Rotina',
    tour3Texto: 'Monte sua semana, peça uma sugestão e acompanhe tudo pelo calendário.',
    tour4Titulo: 'Matérias',
    tour4Texto: 'Cadastre as matérias e os conteúdos de cada bimestre. É assim que o app planeja o que estudar.',
    tour5Titulo: 'Provas e notas',
    tour5Texto: 'Anote tarefas e provas, registre as notas e veja quanto falta para passar direto.',
    tour6Titulo: 'Configurações',
    tour6Texto: 'Escolha cores e fonte. Aqui também fica o backup, para guardar uma cópia dos seus dados.',
    tour7Titulo: 'Você está no caminho!',
    tour7Texto: 'Não precisa fazer tudo de uma vez: um pouco por dia já muda o semestre. Que seus estudos sejam leves e suas conquistas, muitas. Boa sorte!',
    pularTutorial: 'Pular',
    tourVideoTitulo: 'Veja na prática',
    tourIATitulo: 'Importe com ajuda da IA',
    tourIATexto: 'Veja como o plano de ensino vira matérias no app.',
    videoCopiar: '1. Copie as instruções…',
    videoPedir: '2. Envie ao assistente junto com o plano de ensino…',
    videoImportar: '3. Salve o CSV e importe…',
    videoPronto: '4. Confira: está tudo no app.',
    miniAssistente: 'Assistente de IA',
    miniPedido: 'Sua mensagem',
    miniEnviar: 'Enviar',
    miniPedidoTexto: 'Gere o CSV deste plano',
    miniCopiadas: '✓ Instruções copiadas',
    miniResumo: '2 matérias, 3 conteúdos e 1 prova',
    miniConfirmar: 'Confirmar',
    tourVideoTexto: 'Assista a uma semana de estudos sendo montada.',
    videoMateria: 'Cadastrando as matérias…',
    videoMeta: 'Definindo a meta da semana…',
    videoConteudo: 'Adicionando um conteúdo do bimestre…',
    videoRotina: 'Pedindo uma sugestão de rotina…',
    videoFoco: 'Estudando com o cronômetro…',
    videoNota: 'Registrando uma nota…',
    videoResumo: 'E tudo aparece na Visão geral.',
    videoFim: 'Pronto! Agora é a sua vez.',
    pausar: 'Pausar',
    continuar: 'Continuar',
    verDeNovo: 'Ver de novo',
    voltar: 'Voltar',
    proximo: 'Próximo',
    comecarAUsar: 'Começar a usar',
    reverTutorial: 'Rever o tutorial',
    passoDe: '{n} de {total}',
    ajustarLateral: 'Arraste para mudar a largura da barra lateral. Dois cliques voltam ao normal.',
    dicaBackup: 'Seus dados ficam só neste navegador. Baixe uma cópia de vez em quando e guarde em um lugar seguro.',
    baixarBackup: 'Baixar backup',
    restaurarBackup: 'Restaurar de um arquivo',
    nuncaFezBackup: 'Você ainda não fez nenhum backup.',
    backupHoje: 'Último backup: hoje.',
    ultimoBackupEm: 'Último backup: {data}.',
    confirmarRestaurar: 'Restaurar este backup? Os dados que estão neste navegador serão substituídos pelos do arquivo.',
    backupInvalido: 'Esse arquivo não é um backup do app. Nada foi alterado.',
    backupRestaurado: 'Backup restaurado.',
    dicaFonte: 'Escolha o tipo de letra do app.',
    fonte_codigo: 'Código',
    fonte_terminal: 'Terminal',
    fonte_moderna: 'Moderna',
    fonte_classica: 'Clássica',
    fonte_legivel: 'Leitura fácil',
    totalDePontos: 'Total: {total} de {alvo} pontos',
    faltaUm: 'Faltam {pontos} pontos: tire {nota} no bimestre que resta para passar direto.',
    faltamVarios: 'Faltam {pontos} pontos: média {nota} nos {quantos} bimestres que restam para passar direto.',
    aprovacaoGarantida: 'Você já passou direto. Parabéns!',
    vaiParaExame: 'Faltaram {pontos} pontos para passar direto.',
    exameGarantido: 'Você tem direito ao exame.',
    faltaParaExame: 'Para ter direito ao exame: média {nota} no que falta.',
    semExame: 'Não dá mais para alcançar a média {minima}, necessária para o exame.',
    duracao: 'Duração',
    anual: 'Anual',
    semestre1: 'Semestral (1º e 2º bimestres)',
    semestre2: 'Semestral (3º e 4º bimestres)',
    notaDe: 'Nota de {materia}, {bimestre}',
    media: 'Média até agora: {nota}',
    mediaGeral: 'Média geral até agora: {nota}',
    semNota: 'Nenhuma nota ainda',
    notaInvalida: 'Digite uma nota de 0 a 10.',
    semMateriaNotas: 'Cadastre uma matéria na aba Matérias para registrar as notas.',
    dataDaProva: 'Data da prova',
    confirmarRemoverProva: 'Remover a data desta prova?',
    estudarHoje: 'estudar hoje',
    estudarEm: 'estudar em {data}',
    planoApertado: 'Há mais conteúdos do que dias até a prova, então alguns dias têm mais de um. Vá no seu ritmo.',
    doPlano: 'do plano',
    calendario: 'Calendário',
    exportarCalendario: 'Exportar para o calendário',
    incluirRotina: 'Incluir a rotina semanal',
    inicioEstudos: 'Começo dos estudos',
    eventoEstudo: 'Estudar',
    dicaExportar: 'Baixa um arquivo .ics para importar no Google Agenda, Outlook ou Apple. Se mudar algo aqui, a agenda não muda sozinha.',
    nadaParaExportar: 'Não há provas, tarefas futuras nem rotina para exportar.',
    mesAnterior: 'Mês anterior',
    proximoMes: 'Próximo mês',
    legendaProva: 'Prova',
    legendaTarefa: 'Tarefa',
    legendaPlano: 'Conteúdo planejado',
    legendaEstudado: 'Dia com estudo',
    tempoEstudado: 'Tempo estudado: {tempo}',
    nadaNoDia: 'Nada marcado neste dia.',
    naRotina: 'Rotina: {materia}, {minutos} min',
  },
  en: {
    titulo: 'Study Tracker',
    abas: 'Tabs',
    visaoGeral: 'Overview',
    foco: 'Focus',
    materias: 'Subjects',
    tarefasEProvas: 'Tasks and exams',
    hoje: 'Today',
    semana: 'Week',
    progressoMeta: 'Weekly goal progress',
    sequencia: 'Streak',
    pendencias: 'Pending',
    ultimos7: 'Last 7 days',
    materiasSemana: 'Subjects this week',
    proximosPrazos: 'Upcoming deadlines',
    cronometro: 'Timer',
    materiaCronometro: 'Timer subject',
    tipo: 'Type',
    tarefa: 'Task',
    prova: 'Exam',
    exTarefa: 'E.g.: Exercise list',
    rotuloTitulo: 'Title',
    materia: 'Subject',
    data: 'Date',
    adicionar: 'Add',
    exMateria: 'E.g.: Math',
    metaSemanal: 'Weekly goal',
    horasPorSemana: 'Hours per week',
    idioma: 'Language',
    opcoes: 'Options',
    tema: 'Theme',
    modoClaro: 'Light mode',
    modoEdicao: 'Edit mode',
    modoEscuro: 'Dark mode',
    remover: 'Remove',
    metaTexto: '{porcentagem}% of the {meta}h goal',
    umDia: '1 day',
    dias: '{dias} days',
    semMateriaAcompanhar: 'Add a subject in the Subjects tab to track your week.',
    atrasada: ' (overdue)',
    semItens: 'Add your first task or exam using the form above.',
    confirmarRemoverItem: 'Remove this item?',
    semPrazos: 'Tasks and exams with a date show up here.',
    pareCronometro: 'Stop the timer before removing this subject.',
    confirmarRemoverMateria: 'Remove "{materia}", its topics, routine blocks and grades? Time already studied still counts in the totals.',
    semMateria: 'No subject',
    adicioneMateria: 'Add a subject',
    adicionePrimeiro: 'Add a subject first.',
    pararSalvar: 'Stop and save',
    iniciar: 'Start',
    sessaoCurta: 'Sessions under 1 minute are not saved.',
    materiaExiste: 'That subject already exists.',
    carregarExemplo: 'Load example data',
    removerExemplo: 'Remove example data',
    exemploMateria1: 'Calculus',
    exemploMateria2: 'Algorithms',
    exemploMateria3: 'Circuits',
    exemploTarefa1: 'Exercise list',
    exemploTarefa2: 'Calculus exam',
    exemploTarefa3: 'Read chapter 4',
    exemploTarefa4: 'Lab report',
    modo: 'Timer mode',
    modoLivre: 'Free timer',
    modoPomodoro: 'Pomodoro (25 min + 5 min break)',
    faseFoco: 'Time to focus',
    fasePausa: 'Break: stand up, drink water and rest your eyes',
    fimDaPausa: 'Break is over. Start the next focus when you are ready',
    pularPausa: 'Skip break',
    nadaAinda: 'Nothing here yet',
    semMaterias: 'Add your first subject in the field above.',
    semEstudo: 'Start a timer in the Focus tab and your chart shows up here.',
    versaoNova: 'A new version of the app is available.',
    novidadesTitulo: 'What is new',
    novidadeFundo: 'Choose the app background in Settings.',
    novidadeOpcoes: 'Edit, theme and language now live in the three dots.',
    novidadeImportar: 'In Subjects, import a file or use an AI to build it.',
    novidadeExame: 'Exams and grades tells you if you still qualify for the final exam.',
    cliqueFechar: 'Click to close',
    atualizar: 'Update',
    conteudos: 'Topics',
    progressoConteudos: '{feitos} of {total} topics',
    semConteudos: 'No topics yet',
    dicaConteudos: 'Split the subject into small parts, like "Chapter 1".',
    exConteudo: 'New topic',
    conteudoExiste: 'This topic already exists in this subject.',
    confirmarRemoverConteudo: 'Remove the topic "{titulo}"?',
    exemploConteudo1: 'Limits',
    exemploConteudo2: 'Derivatives',
    exemploConteudo3: 'Sorting',
    exemploConteudo4: 'Ohm’s law',
    rotina: 'Routine',
    minhaSemana: 'My week',
    novoBloco: 'New block',
    dia: 'Day',
    minutos: 'Minutes',
    sugerirTitulo: 'Suggest a week',
    diasDeEstudo: 'Which days do you want to study?',
    minutosPorDia: 'Minutes per day',
    sugerir: 'Suggest',
    avisoPrevia: 'Check before using it. This replaces your current routine.',
    usarRotina: 'Use this routine',
    cancelar: 'Cancel',
    descanso: 'Rest day. Enjoy!',
    cumprido: '✓ done',
    hojeMarca: ' · today',
    escolhaUmDia: 'Pick at least one day.',
    foraDaSemana: 'Left out of this week: {materias}',
    confirmarRemoverBloco: 'Remove this block?',
    dicaRotina: 'Build your week below, block by block or from a suggestion.',
    lembretes: 'Reminders',
    rotinaDeHoje: 'Your routine today',
    lembreteAtrasada: '"{titulo}" slipped past its date. How about picking it up today?',
    lembreteHoje: '"{titulo}" is due today. You can do it!',
    lembreteAmanha: '"{titulo}" is due tomorrow. How about starting with 25 minutes?',
    lembreteDoisDias: '"{titulo}" is due in 2 days. A little today helps.',
    lembreteBloco: 'Next in your routine: {materia}, {minutos} min. Shall we start?',
    verTarefa: 'View',
    comecar: 'Start',
    dispensar: 'Not now',
    semRotinaHoje: 'Build your week in the Routine tab to know what to study today.',
    bomDia: 'Good morning! Booting up, one step at a time.',
    boaTarde: 'Good afternoon! Compiling one more step.',
    boaNoite: 'Good evening! One study commit today still counts.',
    primeirosPassos: 'First steps',
    passoMaterias: 'Add your subjects',
    passoConteudos: 'Add the topics',
    passoRotina: 'Build your routine',
    feito: '✓ done',
    ir: 'Go',
    pular: 'Skip',
    editar: 'Edit',
    salvar: 'Save',
    nomeDaMateria: 'Subject name',
    bimestre: 'Term',
    bimestreAtual: 'Current term',
    nomeBimestre: 'Term {n}',
    semBimestre: 'No term',
    progressoBimestre: '{bimestre}: {feitos} of {total}',
    progressoAno: 'Year: {feitos} of {total}',
    notas: 'Grades',
    provasENotas: 'Exams and grades',
    provaEm: 'exam on {data}',
    configuracoes: 'Settings',
    paletaDeCores: 'Color palette',
    dicaPaleta: 'Pick the app color. It applies to light and dark mode.',
    paleta_lavanda: 'Lavender',
    paleta_menta: 'Mint',
    paleta_azul: 'Blue',
    paleta_rosa: 'Pink',
    paleta_pessego: 'Peach',
    paleta_amarelo: 'Yellow',
    fonteDoApp: 'Font',
    dicaTamanho: 'Text size.',
    tamanho_pequena: 'Small',
    tamanho_media: 'Medium',
    tamanho_grande: 'Large',
    tamanho_enorme: 'Extra large',
    fundoDoApp: 'Background',
    dicaFundo: 'Choose the drawing behind the blocks.',
    fundo_liso: 'Plain',
    fundo_circuitos: 'Circuits',
    fundo_pontos: 'Dots',
    fundo_quadriculado: 'Grid',
    fundo_engenharia: 'Engineering',
    backup: 'Data backup',
    importarArquivo: 'Import from file',
    tituloIA: 'Let an AI fill it in',
    dicaIA: 'Send your syllabus to an assistant with these instructions and import the file it creates. Check dates and topics first.',
    copiarPrompt: 'Copy instructions',
    baixarSkill: 'Download Claude skill',
    instrucoesCopiadas: 'Instructions copied. Paste them into the assistant with your material.',
    copieManualmente: 'Copy the text below:',
    ondeSkill: 'The skill goes in the .claude/skills/gerar-csv-estudos/ folder of your user.',
    baixarModelo: 'Download template',
    dicaImportar: 'Bring subjects, topics and exams from a CSV spreadsheet. Nothing you have is deleted.',
    csvSemColuna: 'The materia column is missing in the first line. Use the template.',
    csvLinha: 'Line {linha}: {erro}',
    csvErroMateria: 'subject name empty or longer than 40 letters.',
    csvErroDuracao: 'length must be anual, 1º semestre or 2º semestre.',
    csvErroBimestre: 'term missing or outside the subject length.',
    csvErroConteudo: 'topic longer than 80 letters.',
    csvErroData: 'invalid date. Use day/month/year.',
    csvNadaImportado: 'Nothing was imported. Fix the file:',
    csvNadaNovo: 'Everything in the file is already in the app.',
    csvConfirmar: 'Import? New subjects: {materias}. Topics: {conteudos}. Exams: {provas}.',
    editarTela: 'Arrange the blocks on screen',
    dicaEdicao: 'Drag the blocks wherever you like.',
    restaurarPadrao: 'Reset layout',
    perguntaRestaurar: 'What do you want to reset?',
    dicaRestaurar: 'Only the layout goes back to the original. Subjects, grades, colors and font stay as they are.',
    soEstaPagina: 'This page only',
    todoOApp: 'The whole app',
    concluir: 'Done',
    arrastar: 'Drag',
    moverAntes: 'Move up',
    moverDepois: 'Move down',
    moverEsquerda: 'Slide left',
    moverDireita: 'Slide right',
    tour0Titulo: 'Great to have you here!',
    tour0Texto: 'This app helps you build a study routine, get organized for exams and keep going. Shall we take a quick tour? The data you see now is just an example.',
    tour1Titulo: 'Overview',
    tour1Texto: 'Here are your reminders, today’s routine, time studied and your streak.',
    tour2Titulo: 'Focus',
    tour2Texto: 'Pick a subject and use the free timer or Pomodoro. The time goes into your charts.',
    tour3Titulo: 'Routine',
    tour3Texto: 'Build your week, ask for a suggestion and follow it all on the calendar.',
    tour4Titulo: 'Subjects',
    tour4Texto: 'Add your subjects and the topics of each term. That is how the app plans what to study.',
    tour5Titulo: 'Exams and grades',
    tour5Texto: 'Write down tasks and exams, record grades and see what you need to pass.',
    tour6Titulo: 'Settings',
    tour6Texto: 'Choose colors and font. The backup is here too, to keep a copy of your data.',
    tour7Titulo: 'You are on your way!',
    tour7Texto: 'No need to do it all at once: a little each day changes the whole term. May your studies feel light and your wins be many. Good luck!',
    pularTutorial: 'Skip',
    tourVideoTitulo: 'See it in action',
    tourIATitulo: 'Import with help from AI',
    tourIATexto: 'See how a syllabus turns into subjects in the app.',
    videoCopiar: '1. Copy the instructions…',
    videoPedir: '2. Send them to the assistant with your syllabus…',
    videoImportar: '3. Save the CSV and import it…',
    videoPronto: '4. Check: it is all in the app.',
    miniAssistente: 'AI assistant',
    miniPedido: 'Your message',
    miniEnviar: 'Send',
    miniPedidoTexto: 'Make the CSV for this syllabus',
    miniCopiadas: '✓ Instructions copied',
    miniResumo: '2 subjects, 3 topics and 1 exam',
    miniConfirmar: 'Confirm',
    tourVideoTexto: 'Watch a study week being set up.',
    videoMateria: 'Adding the subjects…',
    videoMeta: 'Setting the weekly goal…',
    videoConteudo: 'Adding a topic for the term…',
    videoRotina: 'Asking for a routine suggestion…',
    videoFoco: 'Studying with the timer…',
    videoNota: 'Recording a grade…',
    videoResumo: 'And it all shows up in the Overview.',
    videoFim: 'Done! Now it is your turn.',
    pausar: 'Pause',
    continuar: 'Resume',
    verDeNovo: 'Watch again',
    voltar: 'Back',
    proximo: 'Next',
    comecarAUsar: 'Start using it',
    reverTutorial: 'Replay the tour',
    passoDe: '{n} of {total}',
    ajustarLateral: 'Drag to resize the sidebar. Double-click to reset.',
    dicaBackup: 'Your data stays only in this browser. Download a copy now and then and keep it somewhere safe.',
    baixarBackup: 'Download backup',
    restaurarBackup: 'Restore from a file',
    nuncaFezBackup: 'You have not made a backup yet.',
    backupHoje: 'Last backup: today.',
    ultimoBackupEm: 'Last backup: {data}.',
    confirmarRestaurar: 'Restore this backup? The data in this browser will be replaced by the file.',
    backupInvalido: 'This file is not a backup from the app. Nothing was changed.',
    backupRestaurado: 'Backup restored.',
    dicaFonte: 'Pick the app typeface.',
    fonte_codigo: 'Code',
    fonte_terminal: 'Terminal',
    fonte_moderna: 'Modern',
    fonte_classica: 'Classic',
    fonte_legivel: 'Easy reading',
    totalDePontos: 'Total: {total} of {alvo} points',
    faltaUm: '{pontos} points to go: score {nota} in the remaining term to pass without a final exam.',
    faltamVarios: '{pontos} points to go: average {nota} in the {quantos} remaining terms to pass without a final exam.',
    aprovacaoGarantida: 'You have already passed. Congratulations!',
    vaiParaExame: '{pontos} points short of passing directly.',
    exameGarantido: 'You qualify for the final exam.',
    faltaParaExame: 'To qualify for the final exam: average {nota} in what is left.',
    semExame: 'The average of {minima} needed for the final exam is out of reach.',
    duracao: 'Length',
    anual: 'Full year',
    semestre1: 'One semester (terms 1 and 2)',
    semestre2: 'One semester (terms 3 and 4)',
    notaDe: '{materia} grade, {bimestre}',
    media: 'Average so far: {nota}',
    mediaGeral: 'Overall average so far: {nota}',
    semNota: 'No grades yet',
    notaInvalida: 'Enter a grade from 0 to 10.',
    semMateriaNotas: 'Add a subject in the Subjects tab to record grades.',
    dataDaProva: 'Exam date',
    confirmarRemoverProva: 'Remove the date of this exam?',
    estudarHoje: 'study today',
    estudarEm: 'study on {data}',
    planoApertado: 'There are more topics than days before the exam, so some days have more than one. Go at your own pace.',
    doPlano: 'from your plan',
    calendario: 'Calendar',
    exportarCalendario: 'Export to calendar',
    incluirRotina: 'Include the weekly routine',
    inicioEstudos: 'Study start time',
    eventoEstudo: 'Study',
    dicaExportar: 'Downloads an .ics file to import into Google Calendar, Outlook or Apple. Changes made here do not update your calendar.',
    nadaParaExportar: 'There are no upcoming exams, tasks or routine to export.',
    mesAnterior: 'Previous month',
    proximoMes: 'Next month',
    legendaProva: 'Exam',
    legendaTarefa: 'Task',
    legendaPlano: 'Planned topic',
    legendaEstudado: 'Day with study',
    tempoEstudado: 'Time studied: {tempo}',
    nadaNoDia: 'Nothing on this day.',
    naRotina: 'Routine: {materia}, {minutos} min',
  },
};

// "estado" guarda todos os dados do app:
//   materias: lista de nomes, ex.: ["Matemática", "Inglês"]
//   sessoes:  lista de { id, materia, data: "AAAA-MM-DD", segundos }
//   conteudos: lista de { id, materia, titulo, estudado, bimestre (1 a 4, ou ausente) }
//   bimestreAtual: de 1 a 4
//   duracoes: { materia: "anual", "s1" ou "s2" } (ausente = anual)
//   notas:    { materia: { bimestre: nota de 0 a 10 } }
//   (provas criadas dentro de uma matéria também têm "bimestre")
//   rotina:   lista de { id, diaSemana (0 = segunda ... 6 = domingo), materia, minutos }
//   idioma:   "pt-BR" ou "en"
//   dispensados: { data, chaves } - lembretes que você adiou hoje
//   guiaDispensado: true se você pulou os primeiros passos
//   meta:     horas de estudo desejadas por semana
//   tarefas:  lista de { id, tipo: "tarefa" ou "prova", titulo, materia, prazo: "AAAA-MM-DD" ou "", concluida }
//   tema:     "claro", "escuro" ou "" (segue o aparelho)
//   modoTimer: "livre" ou "pomodoro"
//   timer:    null (parado) ou { materia, inicio (em milissegundos), fase }
//             fase: "livre", "foco" ou "pausa"
let estado = carregarDados();
let passoDoTutorial = null; // null = tutorial fechado
let editandoTela = false;
let rodadaDoVideo = 0; // muda para interromper a demonstração que estiver rodando
let videoPausado = false;
let videoTerminou = false;
let legendaDoVideo = ""; // o que a demonstração está fazendo agora

/* ---------- Salvar e carregar ---------- */

function criarDadosIniciais() {
  return { materias: [], sessoes: [], conteudos: [], rotina: [], tarefas: [], dispensados: { data: "", chaves: [] }, meta: 10, timer: null, idioma: "pt-BR", modoTimer: "livre", tema: "", guiaDispensado: false, paleta: "lavanda", fonte: "codigo", fundo: "circuitos", tamanho: "media", novidades: "", bimestreAtual: 1, duracoes: {}, notas: {} };
}

function carregarDados() {
  const dadosIniciais = criarDadosIniciais();
  try {
    const dadosSalvos = JSON.parse(localStorage.getItem(CHAVE_ARMAZENAMENTO));
    // O que foi salvo substitui os valores iniciais
    return { ...dadosIniciais, ...dadosSalvos };
  } catch {
    return dadosIniciais;
  }
}

// Sempre que os dados mudam: salva e atualiza a tela
function salvarDados() {
  // Durante o tutorial o que está na tela é só exemplo, então nada é gravado
  if (passoDoTutorial === null) localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(estado));
  atualizarTela();
}

/* ---------- Idioma ---------- */

// Devolve o texto no idioma escolhido, preenchendo os valores entre chaves
function traduzir(chave, valores = {}) {
  let texto = (TEXTOS[estado.idioma] ?? TEXTOS["pt-BR"])[chave];
  for (const [nome, valor] of Object.entries(valores)) {
    texto = texto.replace(`{${nome}}`, () => valor);
  }
  return texto;
}

// Traduz os textos fixos do HTML: data-texto (conteúdo), data-dica (placeholder)
// e data-rotulo (nome lido por leitores de tela)
function traduzirPagina() {
  document.documentElement.lang = estado.idioma;
  document.title = traduzir("titulo");
  for (const elemento of document.querySelectorAll("[data-texto]")) {
    elemento.textContent = traduzir(elemento.dataset.texto);
  }
  for (const elemento of document.querySelectorAll("[data-dica]")) {
    elemento.placeholder = traduzir(elemento.dataset.dica);
  }
  for (const elemento of document.querySelectorAll("[data-rotulo]")) {
    elemento.setAttribute("aria-label", traduzir(elemento.dataset.rotulo));
  }
  for (const botao of document.querySelectorAll("[data-idioma]")) {
    botao.setAttribute("aria-pressed", String(botao.dataset.idioma === estado.idioma));
  }
}

/* ---------- Tema claro e escuro ---------- */

// Se você ainda não escolheu, usa o tema do computador ou celular
function temaAtual() {
  if (estado.tema) return estado.tema;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
}

// O CSS troca as cores de acordo com o atributo data-tema
function aplicarTema() {
  const escuro = temaAtual() === "escuro";
  document.documentElement.dataset.tema = temaAtual();
  document.documentElement.dataset.paleta = estado.paleta;
  document.documentElement.dataset.fonte = estado.fonte;
  document.documentElement.dataset.fundo = estado.fundo;
  document.documentElement.dataset.tamanho = estado.tamanho;
  for (const botao of document.querySelectorAll("[data-escolha-tamanho]")) {
    botao.setAttribute("aria-pressed", String(botao.dataset.escolhaTamanho === estado.tamanho));
  }
  for (const botao of document.querySelectorAll("[data-escolha-fundo]")) {
    botao.setAttribute("aria-pressed", String(botao.dataset.escolhaFundo === estado.fundo));
  }
  for (const botao of document.querySelectorAll("[data-escolha-fonte]")) {
    botao.setAttribute("aria-pressed", String(botao.dataset.escolhaFonte === estado.fonte));
  }
  for (const botao of document.querySelectorAll("[data-escolha-paleta]")) {
    botao.setAttribute("aria-pressed", String(botao.dataset.escolhaPaleta === estado.paleta));
  }

  // O CSS mostra a lua no modo claro e o sol no modo escuro
  for (const botao of document.querySelectorAll("[data-escolha-tema]")) {
    botao.setAttribute("aria-pressed", String((botao.dataset.escolhaTema === "escuro") === escuro));
  }
}

/* ---------- Funções de apoio ---------- */

// Data no fuso local (toISOString usaria UTC e erraria o dia à noite)
function formatarDataLocal(data = new Date()) {
  const doisDigitos = (numero) => String(numero).padStart(2, "0");
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
}

// A semana começa na segunda-feira
function dataDoInicioDaSemana() {
  const data = new Date();
  // getDay() devolve 0 para domingo; esta conta diz quantos dias passaram desde segunda
  const diasDesdeSegunda = (data.getDay() + 6) % 7;
  data.setDate(data.getDate() - diasDesdeSegunda);
  return formatarDataLocal(data);
}

// Transforma segundos em um texto como "1h 30min"
function formatarTempo(segundos) {
  const totalMinutos = Math.floor(segundos / 60);
  const horas = Math.floor(totalMinutos / 60);
  const minutos = totalMinutos % 60;
  return horas ? `${horas}h ${minutos}min` : `${minutos}min`;
}

function somarSegundos(sessoes) {
  return sessoes.reduce((total, sessao) => total + sessao.segundos, 0);
}

function criarElemento(tag, texto) {
  const elemento = document.createElement(tag);
  elemento.textContent = texto;
  return elemento;
}

function criarBotaoRemover(aoClicar) {
  const botao = criarElemento("button", traduzir("remover"));
  botao.type = "button";
  botao.onclick = aoClicar;
  return botao;
}

function adicionarSessao(materia, data, segundos) {
  // Date.now() serve como um identificador único simples
  estado.sessoes.push({ id: Date.now(), materia, data, segundos });
}

/* ---------- Atualizar a tela ---------- */

function atualizarTela() {
  traduzirPagina();
  aplicarTema();
  atualizarSaudacao();
  atualizarPrimeirosPassos();
  atualizarLembretes();
  atualizarRotinaDeHoje();
  atualizarResumoEMeta();
  atualizarGrafico();
  atualizarProgressoDasMaterias();
  atualizarTarefas();
  atualizarPrazos();
  atualizarListaDeMaterias();
  atualizarRotina();
  atualizarCalendario();
  atualizarNotas();
  atualizarAvisoDeBackup();
  atualizarBarraLateral();
  caixasDeDias.forEach(({ rotulo }, dia) => (rotulo.children[1].textContent = nomeDoDia(dia)));
  atualizarSelecoesDeMateria();
  atualizarControlesDoTimer();
  atualizarBotaoDeExemplo();
  atualizarTutorial();
  aplicarDisposicao();
  atualizarEdicao();
  aplicarPosicoes();
}

function atualizarResumoEMeta() {
  const hoje = formatarDataLocal();
  const inicioDaSemana = dataDoInicioDaSemana();
  const sessoesDeHoje = estado.sessoes.filter((sessao) => sessao.data === hoje);
  const sessoesDaSemana = estado.sessoes.filter(
    (sessao) => sessao.data >= inicioDaSemana && sessao.data <= hoje
  );
  const segundosDaSemana = somarSegundos(sessoesDaSemana);

  pegarElemento("total-hoje").textContent = formatarTempo(somarSegundos(sessoesDeHoje));
  pegarElemento("total-semana").textContent = formatarTempo(segundosDaSemana);

  const segundosDaMeta = estado.meta * 3600;
  const porcentagem = Math.round((segundosDaSemana / segundosDaMeta) * 100);
  pegarElemento("meta").value = estado.meta;
  pegarElemento("progresso").value = Math.min(porcentagem, 100);
  pegarElemento("meta-texto").textContent = traduzir("metaTexto", { porcentagem, meta: estado.meta });

  const dias = contarSequencia();
  pegarElemento("sequencia").textContent = dias === 1 ? traduzir("umDia") : traduzir("dias", { dias });
  pegarElemento("pendentes").textContent = estado.tarefas.filter((tarefa) => !tarefa.concluida).length;
}

// Data de "quantidade" dias atrás (0 = hoje)
function diasAtras(quantidade) {
  const data = new Date();
  data.setDate(data.getDate() - quantidade);
  return data;
}

// Dias seguidos com estudo. Se hoje ainda não houve estudo, conta a partir de ontem.
// Com uma rotina montada, um dia sem blocos é descanso e não interrompe a sequência
function contarSequencia() {
  const diasEstudados = new Set(estado.sessoes.map((sessao) => sessao.data));
  const primeiroDia = [...diasEstudados].sort()[0];
  let sequencia = 0;

  for (let atraso = 0; primeiroDia; atraso++) {
    const data = diasAtras(atraso);
    const texto = formatarDataLocal(data);
    if (texto < primeiroDia) break;

    if (diasEstudados.has(texto)) sequencia++;
    else if (atraso > 0 && !ehDescanso(data)) break;
  }
  return sequencia;
}

// 0 = segunda ... 6 = domingo
function diaDaSemana(data) {
  return (data.getDay() + 6) % 7;
}

function ehDescanso(data) {
  if (!estado.rotina.length) return false;
  return !estado.rotina.some((bloco) => bloco.diaSemana === diaDaSemana(data));
}

function atualizarGrafico() {
  // Do dia mais antigo (6 dias atrás) até hoje
  const dias = [6, 5, 4, 3, 2, 1, 0].map((atraso) => {
    const data = diasAtras(atraso);
    const texto = formatarDataLocal(data);
    const sessoes = estado.sessoes.filter((sessao) => sessao.data === texto);
    return {
      nome: data.toLocaleDateString(estado.idioma, { weekday: "short" }).replace(".", ""),
      segundos: somarSegundos(sessoes),
    };
  });

  // O dia com mais estudo ocupa a altura toda (o 1 evita dividir por zero)
  const maior = Math.max(1, ...dias.map((dia) => dia.segundos));

  const colunas = dias.map((dia) => {
    const area = document.createElement("div");
    area.className = "area-da-barra";
    const barra = document.createElement("div");
    barra.className = "barra";
    barra.style.height = `${(dia.segundos / maior) * 100}%`;
    area.append(barra);

    const coluna = document.createElement("li");
    coluna.append(criarElemento("small", formatarTempo(dia.segundos)), area, criarElemento("span", dia.nome));
    return coluna;
  });
  const estudouNaSemana = dias.some((dia) => dia.segundos > 0);
  preencherLista("grafico", estudouNaSemana ? colunas : [], traduzir("semEstudo"));
}

// Mostra quanto cada matéria contribuiu para a meta da semana
function atualizarProgressoDasMaterias() {
  const inicio = dataDoInicioDaSemana();
  const hoje = formatarDataLocal();

  const itens = estado.materias.map((materia) => {
    const sessoes = estado.sessoes.filter(
      (sessao) => sessao.materia === materia && sessao.data >= inicio && sessao.data <= hoje
    );
    const segundos = somarSegundos(sessoes);

    const barra = document.createElement("progress");
    barra.max = estado.meta * 3600;
    barra.value = segundos;
    barra.setAttribute("aria-label", materia);

    const item = document.createElement("li");
    item.className = "empilhado";
    item.append(criarElemento("span", `${materia}: ${formatarTempo(segundos)}`), barra);
    return item;
  });
  preencherLista("progresso-materias", itens, traduzir("semMateriaAcompanhar"));
}

// Aviso amigável para quando ainda não há nada para mostrar
function criarAvisoDeVazio(dica, titulo = "nadaAinda") {
  const aviso = document.createElement("li");
  aviso.className = "vazio";
  aviso.append(criarElemento("strong", traduzir(titulo)), criarElemento("span", dica));
  return aviso;
}

// Coloca os itens na lista ou, se não houver nenhum, o aviso
function preencherLista(id, itens, dica) {
  const conteudo = itens.length ? itens : [criarAvisoDeVazio(dica)];
  pegarElemento(id).replaceChildren(...conteudo);
}

/* ---------- Tarefas e prazos ---------- */

// De "AAAA-MM-DD" para "14/12/2026" (português) ou "Dec 14, 2026" (inglês)
function formatarDataParaTela(data) {
  const [ano, mes, dia] = data.split("-").map(Number);
  const formato = { day: "2-digit", month: estado.idioma === "en" ? "short" : "2-digit", year: "numeric" };
  return new Date(ano, mes - 1, dia).toLocaleDateString(estado.idioma, formato);
}

function descreverTarefa(tarefa) {
  const partes = [tarefa.titulo];
  // Itens antigos não têm "tipo" e são tratados como tarefa
  if (tarefa.tipo === "prova") partes.unshift(traduzir("prova"));
  if (tarefa.materia) partes.push(tarefa.materia);
  if (tarefa.prazo) {
    const atrasada = !tarefa.concluida && tarefa.prazo < formatarDataLocal();
    partes.push(`${formatarDataParaTela(tarefa.prazo)}${atrasada ? traduzir("atrasada") : ""}`);
  }
  return partes.join(" · ");
}

// Pendentes primeiro; depois por prazo (sem prazo vai para o fim)
function compararTarefas(primeira, segunda) {
  return (
    primeira.concluida - segunda.concluida ||
    (primeira.prazo || "9999").localeCompare(segunda.prazo || "9999")
  );
}

function atualizarTarefas() {
  const itens = [...estado.tarefas].sort(compararTarefas).map((tarefa) => {
    const caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.checked = tarefa.concluida;
    caixa.onchange = () => {
      tarefa.concluida = caixa.checked;
      salvarDados();
    };

    const rotulo = document.createElement("label");
    rotulo.append(caixa, criarElemento("span", descreverTarefa(tarefa)));

    const item = document.createElement("li");
    item.className = tarefa.concluida ? "concluida" : "";
    item.append(rotulo, criarBotaoRemover(() => removerTarefa(tarefa.id)));
    return item;
  });
  preencherLista("lista-tarefas", itens, traduzir("semItens"));
}

function removerTarefa(idDaTarefa) {
  if (!confirm(traduzir("confirmarRemoverItem"))) return;
  estado.tarefas = estado.tarefas.filter((tarefa) => tarefa.id !== idDaTarefa);
  salvarDados();
}

// Os 5 prazos mais próximos entre as tarefas pendentes, incluindo as atrasadas
function atualizarPrazos() {
  const itens = estado.tarefas
    .filter((tarefa) => !tarefa.concluida && tarefa.prazo)
    .sort(compararTarefas)
    .slice(0, 5)
    .map((tarefa) => criarElemento("li", descreverTarefa(tarefa)));
  preencherLista("prazos", itens, traduzir("semPrazos"));
}

function atualizarListaDeMaterias() {
  let campoParaFocar = null;
  const caixaDoAtual = pegarElemento("bimestre-atual");
  caixaDoAtual.replaceChildren(...opcoesDeBimestre());
  caixaDoAtual.value = estado.bimestreAtual;

  const itens = estado.materias.map((nomeDaMateria) => {
    const sessoesDaMateria = estado.sessoes.filter((sessao) => sessao.materia === nomeDaMateria);
    const texto = `${nomeDaMateria}: ${formatarTempo(somarSegundos(sessoesDaMateria))}`;
    const conteudos = estado.conteudos.filter((conteudo) => conteudo.materia === nomeDaMateria);

    const cabecalho = document.createElement("div");
    cabecalho.className = "cabecalho-materia";
    if (materiaEmEdicao === nomeDaMateria) {
      const { formulario, campo } = criarFormularioDeNome(nomeDaMateria);
      campoParaFocar = campo;
      cabecalho.append(formulario);
    } else {
      const editar = criarElemento("button", traduzir("editar"));
      editar.type = "button";
      editar.className = "secundario";
      editar.onclick = () => editarMateria(nomeDaMateria);

      const botoes = document.createElement("div");
      botoes.className = "botoes";
      botoes.append(editar, criarBotaoRemover(() => removerMateria(nomeDaMateria)));
      cabecalho.append(criarElemento("span", texto), botoes);
    }

    const duracao = document.createElement("select");
    duracao.setAttribute("aria-label", traduzir("duracao"));
    duracao.append(...opcoesDeDuracao());
    duracao.value = duracaoDa(nomeDaMateria);
    duracao.onchange = () => {
      estado.duracoes[nomeDaMateria] = duracao.value;
      bimestreDoFormulario.delete(nomeDaMateria);
      salvarDados();
    };

    const item = document.createElement("li");
    item.className = "materia";
    item.append(cabecalho, duracao);

    if (conteudos.length) item.append(...criarProgressoDaMateria(nomeDaMateria, conteudos));

    // <details> abre e fecha sozinho; só guardamos quais estão abertos
    const detalhes = document.createElement("details");
    detalhes.open = materiasAbertas.has(nomeDaMateria);
    detalhes.ontoggle = () => {
      if (detalhes.open) materiasAbertas.add(nomeDaMateria);
      else materiasAbertas.delete(nomeDaMateria);
    };

    const lista = document.createElement("ul");
    const grupos = criarGruposDeBimestre(nomeDaMateria, conteudos);
    lista.append(...(conteudos.length ? grupos : [criarAvisoDeVazio(traduzir("dicaConteudos"), "semConteudos")]));

    const { formulario, campo } = criarFormularioDeConteudo(nomeDaMateria);
    if (materiaParaFocar === nomeDaMateria) campoParaFocar = campo;

    detalhes.append(criarElemento("summary", traduzir("conteudos")), lista, formulario);
    item.append(detalhes);
    return item;
  });

  preencherLista("lista-materias", itens, traduzir("semMaterias"));
  const novaDuracao = pegarElemento("duracao-materia");
  const duracaoEscolhida = novaDuracao.value;
  novaDuracao.replaceChildren(...opcoesDeDuracao());
  novaDuracao.value = duracaoEscolhida || "anual";
  campoParaFocar?.focus(); // só funciona depois que o campo está na tela
  materiaParaFocar = "";
}

/* ---------- Editar o nome de uma matéria ---------- */

function editarMateria(nome) {
  materiaEmEdicao = nome; // com "", sai do modo de edição
  nomeDigitado = nome;
  atualizarTela();
}

function criarFormularioDeNome(nomeAtual) {
  const campo = document.createElement("input");
  campo.value = nomeDigitado;
  campo.maxLength = 40;
  campo.required = true;
  campo.setAttribute("aria-label", traduzir("nomeDaMateria"));
  campo.oninput = () => (nomeDigitado = campo.value);
  campo.onkeydown = (evento) => {
    if (evento.key === "Escape") editarMateria("");
  };

  const cancelar = criarElemento("button", traduzir("cancelar"));
  cancelar.type = "button";
  cancelar.onclick = () => editarMateria("");

  const formulario = document.createElement("form");
  formulario.append(campo, criarElemento("button", traduzir("salvar")), cancelar);
  formulario.onsubmit = (evento) => {
    evento.preventDefault();
    renomearMateria(nomeAtual, campo.value.trim());
  };
  return { formulario, campo };
}

// O nome é o que liga a matéria ao resto, por isso é trocado em todos os lugares
function renomearMateria(antigo, novo) {
  if (!novo) return;
  const jaExiste = estado.materias.some(
    (materia) => materia !== antigo && materia.toLowerCase() === novo.toLowerCase()
  );
  if (jaExiste) return alert(traduzir("materiaExiste"));

  estado.materias = estado.materias.map((materia) => (materia === antigo ? novo : materia));
  for (const item of [...estado.sessoes, ...estado.conteudos, ...estado.rotina, ...estado.tarefas]) {
    if (item.materia === antigo) item.materia = novo;
  }
  if (estado.timer?.materia === antigo) estado.timer.materia = novo;
  for (const porMateria of [estado.duracoes, estado.notas]) {
    if (antigo === novo || porMateria[antigo] === undefined) continue;
    porMateria[novo] = porMateria[antigo];
    delete porMateria[antigo];
  }
  // Uma matéria de exemplo que você renomeou passa a ser sua
  estado.materiasDeExemplo = estado.materiasDeExemplo?.filter((materia) => materia !== antigo);

  if (materiasAbertas.delete(antigo)) materiasAbertas.add(novo);
  sugestao = null; // a prévia ainda teria o nome antigo
  materiaEmEdicao = "";
  salvarDados();
}

/* ---------- Conteúdos de cada matéria ---------- */

const BIMESTRES = [1, 2, 3, 4];

// Conteúdos antigos não têm bimestre, por isso o 0 significa "sem bimestre"
function nomeDoBimestre(numero) {
  return numero ? traduzir("nomeBimestre", { n: numero }) : traduzir("semBimestre");
}

function opcoesDeBimestre(numeros = BIMESTRES) {
  return numeros.map((numero) => new Option(nomeDoBimestre(numero), numero));
}

function duracaoDa(materia) {
  return estado.duracoes[materia] ?? "anual";
}

// Uma matéria semestral dura só 2 bimestres
function bimestresDa(materia) {
  return { s1: [1, 2], s2: [3, 4] }[duracaoDa(materia)] ?? BIMESTRES;
}

function opcoesDeDuracao() {
  return [["anual", "anual"], ["s1", "semestre1"], ["s2", "semestre2"]].map(
    ([valor, texto]) => new Option(traduzir(texto), valor)
  );
}

function contarFeitos(conteudos) {
  return { feitos: conteudos.filter((conteudo) => conteudo.estudado).length, total: conteudos.length };
}

// A barra mostra o bimestre atual; se ele estiver vazio, mostra o ano
function criarProgressoDaMateria(materia, conteudos) {
  const doAtual = conteudos.filter((conteudo) => conteudo.bimestre === estado.bimestreAtual);
  const { feitos, total } = contarFeitos(doAtual.length ? doAtual : conteudos);

  const barra = document.createElement("progress");
  barra.max = total;
  barra.value = feitos;
  barra.setAttribute("aria-label", materia);

  let resumo = traduzir("progressoAno", contarFeitos(conteudos));
  if (doAtual.length) {
    const bimestre = nomeDoBimestre(estado.bimestreAtual);
    resumo = `${traduzir("progressoBimestre", { bimestre, ...contarFeitos(doAtual) })} · ${resumo}`;
  }
  return [barra, criarElemento("small", resumo)];
}

// Um grupo que abre e fecha para cada bimestre com conteúdos. O atual começa aberto
function criarGruposDeBimestre(materia, conteudos) {
  const plano = planejarMateria(materia);
  return [...BIMESTRES, 0].flatMap((numero) => {
    const doGrupo = conteudos.filter((conteudo) => (conteudo.bimestre ?? 0) === numero);
    if (!doGrupo.length) return [];

    const chave = `${numero}:${materia}`;
    const detalhes = document.createElement("details");
    detalhes.open = bimestresAbertos.get(chave) ?? (numero === estado.bimestreAtual || numero === 0);
    detalhes.ontoggle = () => bimestresAbertos.set(chave, detalhes.open);

    const { feitos, total } = contarFeitos(doGrupo);
    const lista = document.createElement("ul");
    lista.append(...doGrupo.map((conteudo) => criarLinhaDeConteudo(conteudo, plano)));
    detalhes.append(criarElemento("summary", `${nomeDoBimestre(numero)} · ${feitos}/${total}`));
    if (numero) detalhes.append(criarCampoDaProva(materia, numero));
    if (numero === estado.bimestreAtual && plano.apertado) {
      detalhes.append(criarElemento("small", traduzir("planoApertado")));
    }
    detalhes.append(lista);

    const item = document.createElement("li");
    item.className = "grupo-bimestre";
    item.append(detalhes);
    return [item];
  });
}

function criarLinhaDeConteudo(conteudo, plano) {
  const caixa = document.createElement("input");
  caixa.type = "checkbox";
  caixa.checked = conteudo.estudado;
  caixa.onchange = () => {
    conteudo.estudado = caixa.checked;
    salvarDados();
  };

  const rotulo = document.createElement("label");
  rotulo.append(caixa, criarElemento("span", conteudo.titulo));

  // Permite mudar de bimestre, e dar um aos conteúdos antigos
  const bimestre = document.createElement("select");
  bimestre.setAttribute("aria-label", traduzir("bimestre"));
  // Se a duração mudou, o bimestre antigo do conteúdo continua na lista
  const numeros = BIMESTRES.filter((n) => bimestresDa(conteudo.materia).includes(n) || n === conteudo.bimestre);
  bimestre.append(...(conteudo.bimestre ? [] : [new Option(nomeDoBimestre(0), "")]), ...opcoesDeBimestre(numeros));
  bimestre.value = conteudo.bimestre ?? "";
  bimestre.onchange = () => {
    conteudo.bimestre = Number(bimestre.value);
    delete conteudo.exemplo; // depois de editado, passa a ser seu
    bimestresAbertos.set(`${conteudo.bimestre}:${conteudo.materia}`, true);
    salvarDados();
  };

  const linha = document.createElement("li");
  linha.className = conteudo.estudado ? "conteudo concluida" : "conteudo";
  linha.append(rotulo, bimestre, criarBotaoRemover(() => removerConteudo(conteudo)));

  const data = plano.datas.get(conteudo.id);
  if (data) {
    const quando = data === formatarDataLocal()
      ? traduzir("estudarHoje")
      : traduzir("estudarEm", { data: formatarDataParaTela(data) });
    linha.append(criarElemento("small", quando));
  }
  return linha;
}

function criarFormularioDeConteudo(materia) {
  const campo = document.createElement("input");
  campo.placeholder = traduzir("exConteudo");
  campo.setAttribute("aria-label", traduzir("exConteudo"));
  campo.maxLength = 80;
  campo.required = true;

  const bimestre = document.createElement("select");
  bimestre.setAttribute("aria-label", traduzir("bimestre"));
  const numeros = bimestresDa(materia);
  bimestre.append(...opcoesDeBimestre(numeros));
  bimestre.value = bimestreDoFormulario.get(materia)
    ?? (numeros.includes(estado.bimestreAtual) ? estado.bimestreAtual : numeros[0]);
  bimestre.onchange = () => bimestreDoFormulario.set(materia, Number(bimestre.value));

  const formulario = document.createElement("form");
  formulario.append(campo, bimestre, criarElemento("button", traduzir("adicionar")));
  formulario.onsubmit = (evento) => {
    evento.preventDefault();
    adicionarConteudo(materia, campo.value.trim(), Number(bimestre.value));
  };
  return { formulario, campo };
}

function adicionarConteudo(materia, titulo, bimestre) {
  if (!titulo) return;
  const jaExiste = estado.conteudos.some(
    (conteudo) =>
      conteudo.materia === materia &&
      conteudo.bimestre === bimestre &&
      conteudo.titulo.toLowerCase() === titulo.toLowerCase()
  );
  if (jaExiste) return alert(traduzir("conteudoExiste"));

  estado.conteudos.push({ id: Date.now(), materia, titulo, estudado: false, bimestre });
  bimestresAbertos.set(`${bimestre}:${materia}`, true);
  materiaParaFocar = materia;
  salvarDados();
}

function removerConteudo(conteudo) {
  if (!confirm(traduzir("confirmarRemoverConteudo", { titulo: conteudo.titulo }))) return;
  estado.conteudos = estado.conteudos.filter((outro) => outro.id !== conteudo.id);
  salvarDados();
}

function removerMateria(nomeDaMateria) {
  if (estado.timer?.materia === nomeDaMateria) {
    return alert(traduzir("pareCronometro"));
  }
  if (!confirm(traduzir("confirmarRemoverMateria", { materia: nomeDaMateria }))) return;
  estado.materias = estado.materias.filter((materia) => materia !== nomeDaMateria);
  delete estado.duracoes[nomeDaMateria];
  delete estado.notas[nomeDaMateria];
  estado.conteudos = estado.conteudos.filter((conteudo) => conteudo.materia !== nomeDaMateria);
  estado.rotina = estado.rotina.filter((bloco) => bloco.materia !== nomeDaMateria);
  sugestao = null;
  materiasAbertas.delete(nomeDaMateria);
  salvarDados();
}

// Preenche as caixas de seleção de matéria
function atualizarSelecoesDeMateria() {
  const caixaDaTarefa = pegarElemento("materia-tarefa");
  const materiaDaTarefa = caixaDaTarefa.value;
  caixaDaTarefa.replaceChildren(
    new Option(traduzir("semMateria"), ""),
    ...estado.materias.map((materia) => new Option(materia, materia))
  );
  if (estado.materias.includes(materiaDaTarefa)) caixaDaTarefa.value = materiaDaTarefa;

  const caixa = pegarElemento("materia-timer");
  const escolhaAnterior = caixa.value;
  caixa.replaceChildren(...estado.materias.map((materia) => new Option(materia, materia)));
  if (estado.materias.includes(escolhaAnterior)) caixa.value = escolhaAnterior;
  if (!estado.materias.length) caixa.add(new Option(traduzir("adicioneMateria"), ""));
}

/* ---------- Plano de estudo até a prova ---------- */

function provaDoBimestre(materia, bimestre) {
  return estado.tarefas.find(
    (tarefa) => tarefa.tipo === "prova" && tarefa.materia === materia && tarefa.bimestre === bimestre
  );
}

// A data informada na matéria é uma prova comum, que também aparece em "Tarefas e provas"
function definirDataDaProva(materia, bimestre, prazo) {
  const prova = provaDoBimestre(materia, bimestre);
  if (!prazo) {
    if (!prova || !confirm(traduzir("confirmarRemoverProva"))) return atualizarTela();
    estado.tarefas = estado.tarefas.filter((tarefa) => tarefa !== prova);
  } else if (prova) {
    Object.assign(prova, { prazo, concluida: false });
    delete prova.exemplo;
  } else {
    estado.tarefas.push({
      id: Date.now(), tipo: "prova", titulo: nomeDoBimestre(bimestre), materia, prazo, bimestre, concluida: false,
    });
  }
  salvarDados();
}

function criarCampoDaProva(materia, bimestre) {
  const campo = document.createElement("input");
  campo.type = "date";
  campo.value = provaDoBimestre(materia, bimestre)?.prazo ?? "";
  campo.onchange = () => {
    // Enquanto o ano é digitado, o navegador informa datas como 0002; espera o ano completo
    if (campo.value && campo.value < "2000") return;
    definirDataDaProva(materia, bimestre, campo.value);
  };

  const rotulo = document.createElement("label");
  rotulo.className = "campo-prova";
  rotulo.append(criarElemento("span", traduzir("dataDaProva")), campo);
  return rotulo;
}

// Os próximos dias de estudo de uma matéria, sem chegar na data "limite"
function diasDeEstudo(materia, limite, quantidade) {
  const proximos = [];
  for (let adiante = 0; adiante < 366; adiante++) {
    const data = diasAtras(-adiante);
    const texto = formatarDataLocal(data);
    if (limite ? texto >= limite : proximos.length >= quantidade * 7) break;
    proximos.push({ texto, dia: diaDaSemana(data) });
  }

  // Preferência: dias com bloco da matéria; depois dias com algum bloco; por fim qualquer dia
  const comBloco = (filtro) => proximos.filter(({ dia }) => estado.rotina.some((b) => b.diaSemana === dia && filtro(b)));
  const opcoes = [comBloco((b) => b.materia === materia), comBloco(() => true), proximos];
  return opcoes.find((dias) => dias.length).map((dia) => dia.texto);
}

// Calculado na hora, sem salvar: quando você marca um conteúdo ou atrasa, o plano se refaz sozinho
function planejarMateria(materia) {
  const vazio = { datas: new Map(), apertado: false };
  const pendentes = estado.conteudos.filter(
    (c) => c.materia === materia && !c.estudado && c.bimestre === estado.bimestreAtual
  );
  const prova = provaDoBimestre(materia, estado.bimestreAtual);
  const limite = prova && !prova.concluida ? prova.prazo : "";
  if (!pendentes.length || (limite && limite <= formatarDataLocal())) return vazio;

  const dias = diasDeEstudo(materia, limite, pendentes.length);
  const datas = new Map(
    pendentes.map((conteudo, i) => {
      // Com prova, espalha até a véspera; sem prova, um por dia de estudo
      const posicao = limite ? Math.floor((i * dias.length) / pendentes.length) : i;
      return [conteudo.id, dias[posicao]];
    })
  );
  return { datas, apertado: Boolean(limite) && pendentes.length > dias.length };
}

// Todos os conteúdos planejados, de todas as matérias, com a data de cada um
function listarPlano() {
  return estado.materias.flatMap((materia) => {
    const { datas } = planejarMateria(materia);
    return estado.conteudos
      .filter((conteudo) => datas.has(conteudo.id))
      .map((conteudo) => ({ materia, titulo: conteudo.titulo, data: datas.get(conteudo.id) }));
  });
}

/* ---------- Calendário ---------- */

function atualizarCalendario() {
  const hoje = formatarDataLocal();
  const agora = new Date();
  const primeiro = new Date(agora.getFullYear(), agora.getMonth() + mesDoCalendario, 1);
  const total = new Date(primeiro.getFullYear(), primeiro.getMonth() + 1, 0).getDate();
  const escolhido = diaEscolhido || hoje;
  const plano = listarPlano();

  const nomeDoMes = primeiro.toLocaleDateString(estado.idioma, { month: "long", year: "numeric" });
  pegarElemento("nome-do-mes").textContent = nomeDoMes.charAt(0).toUpperCase() + nomeDoMes.slice(1);
  pegarElemento("mes-anterior").setAttribute("aria-label", traduzir("mesAnterior"));
  pegarElemento("mes-seguinte").setAttribute("aria-label", traduzir("proximoMes"));

  const cabecalho = DIAS.map((dia) => criarElemento("span", nomeDoDia(dia).slice(0, 3)));
  const espacos = Array.from({ length: diaDaSemana(primeiro) }, () => criarElemento("span", ""));
  const celulas = Array.from({ length: total }, (_, i) => {
    const data = formatarDataLocal(new Date(primeiro.getFullYear(), primeiro.getMonth(), i + 1));
    const itens = estado.tarefas.filter((tarefa) => tarefa.prazo === data && !tarefa.concluida);
    const marcas = [
      itens.some((t) => t.tipo === "prova") && "prova",
      itens.some((t) => t.tipo !== "prova") && "tarefa",
      plano.some((p) => p.data === data) && "plano",
    ].filter(Boolean);
    const estudou = estado.sessoes.some((sessao) => sessao.data === data);

    const celula = document.createElement("button");
    celula.type = "button";
    celula.className = ["celula", estudou && "estudado", data === hoje && "hoje"].filter(Boolean).join(" ");
    celula.setAttribute("aria-pressed", String(data === escolhido));
    celula.setAttribute("aria-label", [
      formatarDataParaTela(data),
      ...marcas.map((marca) => traduzir(`legenda${marca.charAt(0).toUpperCase()}${marca.slice(1)}`)),
      estudou ? traduzir("legendaEstudado") : "",
    ].filter(Boolean).join(", "));
    celula.onclick = () => {
      diaEscolhido = data;
      atualizarCalendario();
    };

    const pontos = document.createElement("span");
    pontos.className = "pontos";
    pontos.append(...marcas.map((marca) => {
      const ponto = criarElemento("i", "");
      ponto.className = `ponto ${marca}`;
      return ponto;
    }));
    celula.append(criarElemento("span", String(i + 1)), pontos);
    return celula;
  });
  pegarElemento("grade-do-mes").replaceChildren(...cabecalho, ...espacos, ...celulas);
  atualizarDiaEscolhido(escolhido, plano);
}

function atualizarDiaEscolhido(data, plano) {
  const [ano, mes, dia] = data.split("-").map(Number);
  const segundos = somarSegundos(estado.sessoes.filter((sessao) => sessao.data === data));
  const blocos = data >= formatarDataLocal()
    ? estado.rotina.filter((bloco) => bloco.diaSemana === diaDaSemana(new Date(ano, mes - 1, dia)))
    : [];

  const linhas = [
    ...estado.tarefas.filter((tarefa) => tarefa.prazo === data).map(descreverTarefa),
    ...plano.filter((p) => p.data === data).map((p) => `${p.materia} · ${p.titulo} (${traduzir("doPlano")})`),
    ...blocos.map((bloco) => traduzir("naRotina", { materia: bloco.materia, minutos: bloco.minutos })),
    ...(segundos ? [traduzir("tempoEstudado", { tempo: formatarTempo(segundos) })] : []),
  ];
  pegarElemento("titulo-do-dia").textContent = formatarDataParaTela(data);
  pegarElemento("itens-do-dia").replaceChildren(
    ...(linhas.length ? linhas : [traduzir("nadaNoDia")]).map((texto) => {
      const item = document.createElement("li");
      item.append(criarElemento("span", texto));
      return item;
    })
  );
}

/* ---------- Notas ---------- */

function formatarNota(nota) {
  return nota.toLocaleString(estado.idioma, { minimumFractionDigits: 1, maximumFractionDigits: 2 });
}

function calcularMedia(notas) {
  return notas.reduce((soma, nota) => soma + nota, 0) / notas.length;
}

const MEDIA_PARA_PASSAR = 7; // média para passar direto, sem exame

const MEDIA_PARA_EXAME = 3; // média mínima para ter direito ao exame

// Quanto falta para a aprovação direta: 28 pontos nas anuais e 14 nas semestrais
function situacaoDaMateria(materia) {
  const bimestres = bimestresDa(materia);
  const notas = bimestres.map((n) => estado.notas[materia]?.[n]).filter((nota) => nota !== undefined);
  const arredondar = (valor) => Math.round(valor * 100) / 100; // evita sobras como 0.0000001
  const alvo = MEDIA_PARA_PASSAR * bimestres.length;
  const total = arredondar(notas.reduce((soma, nota) => soma + nota, 0));
  const pontos = arredondar(alvo - total);
  const quantos = bimestres.length - notas.length;

  let chave = quantos === 1 ? "faltaUm" : "faltamVarios";
  if (pontos <= 0) chave = "aprovacaoGarantida";
  else if (pontos > quantos * 10) chave = "vaiParaExame"; // nem com 10 em tudo daria
  // Arredonda para cima, para a nota sugerida nunca ficar abaixo do necessário
  const nota = quantos ? Math.ceil(arredondar((pontos / quantos) * 100)) / 100 : 0;

  // Só interessa o exame quando já não dá mais para passar direto
  let exame = null;
  if (chave === "vaiParaExame") {
    const faltam = arredondar(MEDIA_PARA_EXAME * bimestres.length - total);
    if (faltam <= 0) exame = { chave: "exameGarantido" };
    else if (faltam > quantos * 10) exame = { chave: "semExame" };
    else exame = { chave: "faltaParaExame", nota: Math.ceil(arredondar((faltam / quantos) * 100)) / 100 };
  }

  return { alvo, total, pontos, quantos, nota, exame, chave, temNotas: notas.length > 0 };
}

// Aceita "7", "7,5" ou "7.5". Deixar o campo vazio apaga a nota
function definirNota(materia, bimestre, texto) {
  const digitado = texto.trim();
  const nota = Number(digitado.replace(",", "."));
  if (digitado && !(nota >= 0 && nota <= 10)) {
    alert(traduzir("notaInvalida"));
    return atualizarTela();
  }
  const daMateria = { ...estado.notas[materia] };
  if (digitado) daMateria[bimestre] = nota;
  else delete daMateria[bimestre];

  if (Object.keys(daMateria).length) estado.notas[materia] = daMateria;
  else delete estado.notas[materia];
  salvarDados();
}

function atualizarNotas() {
  const todas = [];
  const itens = estado.materias.map((materia) => {
    const notas = estado.notas[materia] ?? {};
    const linhas = BIMESTRES.filter((n) => bimestresDa(materia).includes(n) || notas[n] !== undefined).map((numero) => {
      const campo = document.createElement("input");
      campo.inputMode = "decimal";
      campo.maxLength = 5;
      campo.value = notas[numero] === undefined ? "" : formatarNota(notas[numero]);
      campo.setAttribute("aria-label", traduzir("notaDe", { materia, bimestre: nomeDoBimestre(numero) }));
      campo.onchange = () => definirNota(materia, numero, campo.value);

      const barra = document.createElement("progress");
      barra.max = 10;
      barra.value = notas[numero] ?? 0;
      barra.setAttribute("aria-hidden", "true");

      const linha = document.createElement("li");
      linha.className = "nota";
      linha.append(criarElemento("span", nomeDoBimestre(numero)), barra, campo);
      const prazo = provaDoBimestre(materia, numero)?.prazo;
      if (prazo) linha.append(criarElemento("small", traduzir("provaEm", { data: formatarDataParaTela(prazo) })));
      return linha;
    });

    const registradas = Object.values(notas);
    todas.push(...registradas);
    const lista = document.createElement("ul");
    lista.append(...linhas);

    const situacao = situacaoDaMateria(materia);
    const barraDoTotal = document.createElement("progress");
    barraDoTotal.max = situacao.alvo;
    barraDoTotal.value = Math.min(situacao.total, situacao.alvo);
    barraDoTotal.setAttribute("aria-label", materia);

    const item = document.createElement("li");
    item.className = "materia";
    item.append(
      criarElemento("strong", materia),
      criarElemento("small", traduzir({ s1: "semestre1", s2: "semestre2" }[duracaoDa(materia)] ?? "anual")),
      lista,
      criarElemento("small", registradas.length
        ? traduzir("media", { nota: formatarNota(calcularMedia(registradas)) })
        : traduzir("semNota")),
      barraDoTotal,
      criarElemento("small", traduzir("totalDePontos", {
        total: formatarNota(situacao.total), alvo: situacao.alvo,
      }))
    );
    if (situacao.temNotas) {
      item.append(criarElemento("span", traduzir(situacao.chave, {
        pontos: formatarNota(situacao.pontos), nota: formatarNota(situacao.nota), quantos: situacao.quantos,
      })));
    }
    if (situacao.exame) {
      item.append(criarElemento("small", traduzir(situacao.exame.chave, {
        nota: formatarNota(situacao.exame.nota ?? 0), minima: MEDIA_PARA_EXAME,
      })));
    }
    return item;
  });
  preencherLista("lista-notas", itens, traduzir("semMateriaNotas"));
  pegarElemento("media-geral").textContent = todas.length
    ? traduzir("mediaGeral", { nota: formatarNota(calcularMedia(todas)) })
    : "";
}

/* ---------- Rotina ---------- */

const DIAS = [0, 1, 2, 3, 4, 5, 6]; // 0 = segunda

// 01/01/2024 foi uma segunda-feira, por isso serve de ponto de partida
function nomeDoDia(diaSemana) {
  const nome = new Date(2024, 0, 1 + diaSemana).toLocaleDateString(estado.idioma, { weekday: "long" });
  return nome.charAt(0).toUpperCase() + nome.slice(1);
}

// Blocos já cumpridos nesta semana. Blocos da mesma matéria no mesmo dia somam as durações
function blocosCumpridos(diaSemana) {
  const data = new Date();
  data.setDate(data.getDate() - diaDaSemana(data) + diaSemana);
  const texto = formatarDataLocal(data);
  const minutosPedidos = {};
  const cumpridos = new Set();

  for (const bloco of estado.rotina.filter((b) => b.diaSemana === diaSemana)) {
    minutosPedidos[bloco.materia] = (minutosPedidos[bloco.materia] ?? 0) + bloco.minutos;
    const estudado = somarSegundos(
      estado.sessoes.filter((sessao) => sessao.data === texto && sessao.materia === bloco.materia)
    );
    if (estudado >= minutosPedidos[bloco.materia] * 60) cumpridos.add(bloco.id);
  }
  return cumpridos;
}

function opcoesDeDia() {
  return DIAS.map((dia) => new Option(nomeDoDia(dia), dia));
}

function opcoesDeMateria() {
  if (!estado.materias.length) return [new Option(traduzir("adicioneMateria"), "")];
  return estado.materias.map((materia) => new Option(materia, materia));
}

// Depois de editado, um bloco de exemplo passa a ser seu
function alterarBloco(bloco, mudanca) {
  Object.assign(bloco, mudanca);
  delete bloco.exemplo;
  salvarDados();
}

function criarLinhaDeBloco(bloco, cumprido) {
  const materia = document.createElement("select");
  materia.setAttribute("aria-label", traduzir("materia"));
  materia.append(...opcoesDeMateria());
  materia.value = bloco.materia;
  materia.onchange = () => alterarBloco(bloco, { materia: materia.value });

  const minutos = document.createElement("input");
  minutos.type = "number";
  minutos.min = 5;
  minutos.max = 600;
  minutos.value = bloco.minutos;
  minutos.setAttribute("aria-label", traduzir("minutos"));
  minutos.onchange = () => {
    const valor = Math.round(Number(minutos.value));
    if (valor >= 5 && valor <= 600) alterarBloco(bloco, { minutos: valor });
    else atualizarRotina(); // valor inválido: volta ao anterior
  };

  const dia = document.createElement("select");
  dia.setAttribute("aria-label", traduzir("dia"));
  dia.append(...opcoesDeDia());
  dia.value = bloco.diaSemana;
  dia.onchange = () => alterarBloco(bloco, { diaSemana: Number(dia.value) });

  const linha = document.createElement("li");
  linha.className = "bloco";
  linha.append(materia, minutos, dia, criarBotaoRemover(() => removerBloco(bloco.id)));
  if (cumprido) linha.append(criarElemento("small", traduzir("cumprido")));
  return linha;
}

function removerBloco(idDoBloco) {
  if (!confirm(traduzir("confirmarRemoverBloco"))) return;
  estado.rotina = estado.rotina.filter((bloco) => bloco.id !== idDoBloco);
  salvarDados();
}

function atualizarRotina() {
  const hoje = diaDaSemana(new Date());

  const dias = DIAS.map((diaSemana) => {
    // Só dá para marcar como cumprido o que é de hoje ou de antes
    const cumpridos = diaSemana <= hoje ? blocosCumpridos(diaSemana) : new Set();
    const blocos = estado.rotina.filter((bloco) => bloco.diaSemana === diaSemana);

    const titulo = criarElemento("strong", nomeDoDia(diaSemana) + (diaSemana === hoje ? traduzir("hojeMarca") : ""));
    const lista = document.createElement("ul");
    lista.append(...blocos.map((bloco) => criarLinhaDeBloco(bloco, cumpridos.has(bloco.id))));

    const item = document.createElement("li");
    item.className = diaSemana === hoje ? "dia hoje" : "dia";
    item.append(titulo, blocos.length ? lista : criarElemento("small", traduzir("descanso")));
    return item;
  });
  // Sem nenhum bloco, mostra o aviso em vez de sete dias de descanso
  preencherLista("semana", estado.rotina.length ? dias : [], traduzir("dicaRotina"));

  for (const [id, opcoes] of [["dia-bloco", opcoesDeDia()], ["materia-bloco", opcoesDeMateria()]]) {
    const caixa = pegarElemento(id);
    const anterior = caixa.value;
    caixa.replaceChildren(...opcoes);
    if (anterior !== "" && opcoes.some((opcao) => String(opcao.value) === anterior)) caixa.value = anterior;
  }
  atualizarPrevia();
}

/* ---------- Sugestão de rotina ---------- */

// Divide o tempo em até 3 blocos por dia. Matérias com mais conteúdos pendentes no bimestre atual
// (ou ainda sem bimestre) aparecem mais
function montarSugestao(dias, minutosPorDia) {
  const blocosPorDia = Math.min(3, Math.max(1, Math.floor(minutosPorDia / 30)));
  // Matérias semestrais fora do bimestre atual não entram
  const emCurso = estado.materias.filter((nome) => bimestresDa(nome).includes(estado.bimestreAtual));
  const materias = (emCurso.length ? emCurso : estado.materias)
    .map((nome) => ({
      nome,
      peso: 1 + estado.conteudos.filter(
        (c) => c.materia === nome && !c.estudado && (c.bimestre ?? estado.bimestreAtual) === estado.bimestreAtual
      ).length,
      vezes: 0,
    }))
    .sort((a, b) => b.peso - a.peso);

  // Cada vaga vai para quem tem mais peso em relação ao que já recebeu.
  // Quem ainda não recebeu nada tem prioridade
  const vagas = dias.length * blocosPorDia;
  for (let vaga = 0; vaga < vagas; vaga++) {
    const semVaga = materias.find((materia) => materia.vezes === 0);
    const escolhida =
      semVaga ?? materias.reduce((melhor, m) => (m.peso / (m.vezes + 1) > melhor.peso / (melhor.vezes + 1) ? m : melhor));
    escolhida.vezes++;
  }
  const fora = materias.filter((materia) => materia.vezes === 0).map((materia) => materia.nome);

  const blocos = [];
  const duracao = Math.floor(minutosPorDia / blocosPorDia);
  for (const diaSemana of dias) {
    const doDia = [];
    for (let i = 0; i < blocosPorDia; i++) {
      // Prefere quem tem mais vagas sobrando e ainda não está neste dia
      const disponiveis = materias.filter((m) => m.vezes > 0).sort((a, b) => b.vezes - a.vezes);
      const materia = disponiveis.find((m) => !doDia.some((b) => b.materia === m.nome)) ?? disponiveis[0];
      materia.vezes--;

      // O primeiro bloco recebe a sobra da divisão
      const minutos = i === 0 ? minutosPorDia - duracao * (blocosPorDia - 1) : duracao;
      const repetido = doDia.find((b) => b.materia === materia.nome);
      if (repetido) repetido.minutos += minutos;
      else doDia.push({ diaSemana, materia: materia.nome, minutos });
    }
    blocos.push(...doDia);
  }
  return { blocos, fora };
}

function atualizarPrevia() {
  pegarElemento("previa").hidden = !sugestao;
  if (!sugestao) return;

  const linhas = sugestao.blocos.map((bloco) =>
    criarElemento("li", `${nomeDoDia(bloco.diaSemana)} · ${bloco.materia} · ${bloco.minutos}min`)
  );
  pegarElemento("lista-previa").replaceChildren(...linhas);
  pegarElemento("fora-da-semana").textContent = sugestao.fora.length
    ? traduzir("foraDaSemana", { materias: sugestao.fora.join(", ") })
    : "";
}

// Cria as 7 caixinhas de dias uma vez, com segunda a sexta marcadas
function criarCaixasDeDias() {
  const caixas = DIAS.map((dia) => {
    const caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.value = dia;
    caixa.checked = dia < 5;

    const rotulo = document.createElement("label");
    rotulo.append(caixa, criarElemento("span", nomeDoDia(dia)));
    return { caixa, rotulo };
  });
  pegarElemento("dias-sugestao").append(...caixas.map((item) => item.rotulo));
  return caixas;
}

/* ---------- Saudação e primeiros passos ---------- */

function atualizarSaudacao() {
  const hora = new Date().getHours();
  let chave = "boaNoite";
  if (hora >= 5 && hora < 12) chave = "bomDia";
  else if (hora >= 12 && hora < 18) chave = "boaTarde";
  pegarElemento("saudacao").textContent = traduzir(chave);
}

// Guia para quem está começando. Some quando os três passos estão feitos
function atualizarPrimeirosPassos() {
  const passos = [
    { texto: "passoMaterias", feito: estado.materias.length > 0, aba: "materias" },
    { texto: "passoConteudos", feito: estado.conteudos.length > 0, aba: "materias" },
    { texto: "passoRotina", feito: estado.rotina.length > 0, aba: "rotina" },
  ];
  pegarElemento("primeiros-passos").hidden = estado.guiaDispensado || passos.every((passo) => passo.feito);

  const itens = passos.map((passo, indice) => {
    const item = document.createElement("li");
    item.append(criarElemento("span", `${indice + 1}. ${traduzir(passo.texto)}`));

    if (passo.feito) {
      item.append(criarElemento("small", traduzir("feito")));
    } else {
      const botao = criarElemento("button", traduzir("ir"));
      botao.type = "button";
      botao.className = "principal";
      botao.onclick = () => (window.location.hash = passo.aba);
      item.append(botao);
    }
    return item;
  });
  pegarElemento("passos").replaceChildren(...itens);
}

/* ---------- Lembretes e rotina de hoje ---------- */

function blocosDeHoje() {
  const hoje = diaDaSemana(new Date());
  return estado.rotina.filter((bloco) => bloco.diaSemana === hoje);
}

// Leva para a aba Foco com a matéria já escolhida
function comecarBloco(bloco) {
  if (!estado.timer) pegarElemento("materia-timer").value = bloco.materia;
  window.location.hash = "foco";
}

// Todos os lembretes possíveis, do mais urgente para o menos urgente
function listarLembretes() {
  const datas = [0, 1, 2].map((dias) => formatarDataLocal(diasAtras(-dias))); // hoje, amanhã, depois
  const pendentes = estado.tarefas.filter((tarefa) => !tarefa.concluida && tarefa.prazo).sort(compararTarefas);
  const verTarefas = () => (window.location.hash = "tarefas");

  const nomeDaTarefa = (tarefa) =>
    tarefa.tipo === "prova" ? `${traduzir("prova")}: ${tarefa.titulo}` : tarefa.titulo;
  const criar = (tarefa, chave) => ({
    chave: `tarefa:${tarefa.id}`,
    texto: traduzir(chave, { titulo: nomeDaTarefa(tarefa) }),
    botao: "verTarefa",
    acao: verTarefas,
  });

  const atrasadas = pendentes.filter((tarefa) => tarefa.prazo < datas[0]).map((t) => criar(t, "lembreteAtrasada"));
  const chaves = ["lembreteHoje", "lembreteAmanha", "lembreteDoisDias"];
  const proximas = pendentes
    .filter((tarefa) => datas.includes(tarefa.prazo))
    .map((tarefa) => criar(tarefa, chaves[datas.indexOf(tarefa.prazo)]));

  return [...atrasadas, ...proximas];
}

function lembreteDoProximoBloco(dispensados) {
  const cumpridos = blocosCumpridos(diaDaSemana(new Date()));
  const bloco = blocosDeHoje().find((b) => !cumpridos.has(b.id) && !dispensados.includes(`bloco:${b.id}`));
  if (!bloco) return [];
  return [{
    chave: `bloco:${bloco.id}`,
    texto: traduzir("lembreteBloco", { materia: bloco.materia, minutos: bloco.minutos }),
    botao: "comecar",
    acao: () => comecarBloco(bloco),
  }];
}

// "Agora não" vale só até o fim do dia
function dispensadosHoje() {
  return estado.dispensados.data === formatarDataLocal() ? estado.dispensados.chaves : [];
}

function dispensarLembrete(chave) {
  estado.dispensados = { data: formatarDataLocal(), chaves: [...dispensadosHoje(), chave] };
  salvarDados();
}

function atualizarLembretes() {
  const dispensados = dispensadosHoje();
  const lembretes = [...listarLembretes(), ...lembreteDoProximoBloco(dispensados)]
    .filter((lembrete) => !dispensados.includes(lembrete.chave))
    .slice(0, 3);

  const itens = lembretes.map((lembrete) => {
    const abrir = criarElemento("button", traduzir(lembrete.botao));
    abrir.type = "button";
    abrir.className = "principal";
    abrir.onclick = lembrete.acao;

    const adiar = criarElemento("button", traduzir("dispensar"));
    adiar.type = "button";
    adiar.onclick = () => dispensarLembrete(lembrete.chave);

    const botoes = document.createElement("div");
    botoes.append(abrir, adiar);

    const item = document.createElement("li");
    item.className = "lembrete";
    item.append(criarElemento("span", lembrete.texto), botoes);
    return item;
  });

  pegarElemento("lembretes").replaceChildren(...itens);
  pegarElemento("cartao-lembretes").hidden = !itens.length;
}

function atualizarRotinaDeHoje() {
  const cumpridos = blocosCumpridos(diaDaSemana(new Date()));
  const itens = blocosDeHoje().map((bloco) => {
    const item = document.createElement("li");
    item.append(criarElemento("span", `${bloco.materia} · ${bloco.minutos}min`));

    if (cumpridos.has(bloco.id)) {
      item.append(criarElemento("small", traduzir("cumprido")));
    } else {
      const botao = criarElemento("button", traduzir("comecar"));
      botao.type = "button";
      botao.className = "principal";
      botao.onclick = () => comecarBloco(bloco);
      item.append(botao);
    }
    return item;
  });

  const hoje = formatarDataLocal();
  const planejados = listarPlano().filter((p) => p.data === hoje).map((p) => {
    const item = document.createElement("li");
    item.append(criarElemento("span", `${p.materia} · ${p.titulo}`), criarElemento("small", traduzir("doPlano")));
    return item;
  });

  // Sem rotina: convite para montar. Com rotina, mas nada hoje: descanso
  if (!estado.rotina.length && !planejados.length) {
    return preencherLista("rotina-hoje", [], traduzir("semRotinaHoje"));
  }
  const todos = [...itens, ...planejados];
  pegarElemento("rotina-hoje").replaceChildren(
    ...(todos.length ? todos : [criarElemento("li", traduzir("descanso"))])
  );
}

/* ---------- Dados de exemplo ---------- */

// Tudo o que é criado aqui é marcado como exemplo, para poder ser removido
// depois sem tocar no que você cadastrou
function temExemplo() {
  return [...estado.sessoes, ...estado.tarefas, ...estado.conteudos, ...estado.rotina].some((item) => item.exemplo);
}

function atualizarBotaoDeExemplo() {
  // Os exemplos agora aparecem no tutorial; o botão só serve para remover os já carregados
  pegarElemento("btn-exemplo").textContent = traduzir("removerExemplo");
  pegarElemento("btn-exemplo").hidden = !temExemplo();
}

function carregarExemplo() {
  const materias = [1, 2, 3].map((numero) => traduzir(`exemploMateria${numero}`));
  const novas = materias.filter((materia) => !estado.materias.includes(materia));
  estado.materias.push(...novas);
  estado.materiasDeExemplo = novas;
  carregarConteudosDeExemplo(materias);
  // [dia da semana, posição da matéria, minutos]
  [[0, 0, 50], [1, 1, 45], [2, 0, 45], [3, 2, 30], [4, 1, 45]].forEach(([diaSemana, posicao, minutos], indice) => {
    estado.rotina.push({ id: Date.now() + indice, diaSemana, materia: materias[posicao], minutos, exemplo: true });
  });

  // [quantos dias atrás, posição da matéria, minutos]
  const sessoes = [
    [0, 0, 50], [0, 2, 25], [1, 1, 60], [2, 0, 90], [3, 2, 40],
    [4, 1, 30], [4, 0, 45], [5, 0, 75], [6, 2, 20],
  ];
  sessoes.forEach(([atraso, posicao, minutos], indice) => {
    estado.sessoes.push({
      id: Date.now() + indice,
      materia: materias[posicao],
      data: formatarDataLocal(diasAtras(atraso)),
      segundos: minutos * 60,
      exemplo: true,
    });
  });

  // [tipo, posição da matéria, dias até o prazo, concluída]
  const tarefas = [
    ["tarefa", 0, 2, false], ["prova", 0, 6, false], ["tarefa", 1, -1, false], ["tarefa", 2, 0, true],
  ];
  tarefas.forEach(([tipo, posicao, emDias, concluida], indice) => {
    estado.tarefas.push({
      id: Date.now() + indice,
      tipo,
      titulo: traduzir(`exemploTarefa${indice + 1}`),
      materia: materias[posicao],
      prazo: formatarDataLocal(diasAtras(-emDias)), // número negativo = dias à frente
      concluida,
      exemplo: true,
    });
  });
}

function carregarConteudosDeExemplo(materias) {
  // [posição da matéria, já estudado]
  const conteudos = [[0, true], [0, false], [1, false], [2, true]];
  conteudos.forEach(([posicao, estudado], indice) => {
    estado.conteudos.push({
      id: Date.now() + indice,
      materia: materias[posicao],
      titulo: traduzir(`exemploConteudo${indice + 1}`),
      estudado,
      bimestre: estado.bimestreAtual,
      exemplo: true,
    });
  });
}

function removerExemplo() {
  estado.sessoes = estado.sessoes.filter((sessao) => !sessao.exemplo);
  estado.tarefas = estado.tarefas.filter((tarefa) => !tarefa.exemplo);
  estado.conteudos = estado.conteudos.filter((conteudo) => !conteudo.exemplo);

  // Uma matéria de exemplo fica se você já a usou em algo seu
  estado.rotina = estado.rotina.filter((bloco) => !bloco.exemplo);
  const emUso = new Set([...estado.sessoes, ...estado.tarefas, ...estado.conteudos, ...estado.rotina].map((item) => item.materia));
  if (estado.timer) emUso.add(estado.timer.materia);
  Object.keys(estado.notas).forEach((materia) => emUso.add(materia));
  estado.materias = estado.materias.filter(
    (materia) => !estado.materiasDeExemplo?.includes(materia) || emUso.has(materia)
  );
  delete estado.materiasDeExemplo;
}

/* ---------- Tutorial ---------- */

// Cada passo tem sua aba e seus textos; o primeiro é a boas-vindas e o último, a despedida
const PASSOS_DO_TUTORIAL = [
  ["geral", "tour0"], ["geral", "tour1"], ["foco", "tour2"], ["rotina", "tour3"],
  ["materias", "tour4"], ["tarefas", "tour5"], ["config", "tour6"], ["materias", "tourVideo"], ["materias", "tourIA"], ["geral", "tour7"],
];

// Uma cópia vazia do app, mantendo a aparência que você escolheu
function prepararCopiaVazia() {
  const { idioma, tema, paleta, fonte, larguraLateral, disposicao } = estado;
  estado = { ...criarDadosIniciais(), idioma, tema, paleta, fonte, larguraLateral, disposicao, guiaDispensado: true };
  materiasAbertas.clear();
  sugestao = null;
}

function prepararDemonstracao() {
  prepararCopiaVazia();
  carregarExemplo();
  const [primeira, segunda] = estado.materias;
  estado.notas = { [primeira]: { 1: 8, 2: 7 }, [segunda]: { 1: 6.5 } };
  estado.tarefas.find((tarefa) => tarefa.tipo === "prova").bimestre = 1;
}

function irParaAba(aba) {
  window.history.replaceState(null, "", `#${aba}`);
  mostrarAba();
}

function mostrarPasso(passo) {
  pararVideo();
  passoDoTutorial = passo;
  const [aba, chave] = PASSOS_DO_TUTORIAL[passo];
  const ehVideo = chave in VIDEOS;
  prepararDemonstracao();
  pegarElemento("tutorial").classList.toggle("modo-video", ehVideo);
  pegarElemento("player").hidden = !ehVideo;

  irParaAba(aba);
  atualizarTela();
  window.scrollTo(0, 0);
  pegarElemento("tour-proximo").focus();
  if (ehVideo) rodarVideo();
}

/* A demonstração: um "vídeo" desenhado numa tela reduzida, sem mexer nos seus dados */

function pararVideo() {
  rodadaDoVideo++;
  videoPausado = false;
  videoTerminou = false;
  legendaDoVideo = "";
}

// Espera um tempo, sem contar enquanto está pausado. Se o passo mudou, interrompe tudo
async function esperar(milissegundos, rodada) {
  let restante = milissegundos;
  while (restante > 0 || videoPausado) {
    await new Promise((resolver) => setTimeout(resolver, 50));
    if (rodada !== rodadaDoVideo) throw new Error("demonstração interrompida");
    if (!videoPausado) restante -= 50;
  }
}

// O que acontece em cada cena: campo preenchido, botão clicado e o que aparece depois
function criarCenas() {
  const [calculo, algoritmos] = [traduzir("exemploMateria1"), traduzir("exemploMateria2")];
  const conteudo = traduzir("exemploConteudo1");
  const bimestre = traduzir("nomeBimestre", { n: 1 });
  return [
    { aba: "materias", legenda: "videoMateria", campo: traduzir("materia"), botao: traduzir("adicionar"),
      entradas: [[calculo, calculo], [algoritmos, algoritmos]] },
    { aba: "materias", legenda: "videoMeta", campo: traduzir("horasPorSemana"), botao: traduzir("salvar"),
      entradas: [["12", `${traduzir("metaSemanal")}: 12h`]] },
    { aba: "materias", legenda: "videoConteudo", campo: `${calculo} · ${bimestre}`, botao: traduzir("adicionar"),
      entradas: [[conteudo, `${conteudo} · ${traduzir("estudarHoje")}`]] },
    { aba: "rotina", legenda: "videoRotina", campo: traduzir("minutosPorDia"), botao: traduzir("sugerir"),
      entradas: [["60", [0, 1, 2].map((dia) => `${nomeDoDia(dia)} · ${dia === 1 ? algoritmos : calculo} · 60min`)]] },
    { aba: "foco", legenda: "videoFoco", relogio: true, botao: traduzir("iniciar") },
    { aba: "tarefas", legenda: "videoNota", campo: `${calculo} · ${bimestre}`, botao: traduzir("salvar"),
      entradas: [["8,0", [`${bimestre}: 8,0`, traduzir("totalDePontos", { total: "8,0", alvo: 28 })]]] },
    { aba: "geral", legenda: "videoResumo", resumo: [
      [traduzir("hoje"), "25min"], [traduzir("semana"), "25min"], [traduzir("sequencia"), traduzir("umDia")], [traduzir("pendencias"), "0"],
    ] },
  ];
}

// Segundo vídeo: do plano de ensino ao app, com a ajuda de uma IA
function criarCenasDaIA() {
  const materias = traduzir("materias");
  const [calculo, algoritmos] = [traduzir("exemploMateria1"), traduzir("exemploMateria2")];
  return [
    { aba: "materias", legenda: "videoCopiar", botao: traduzir("copiarPrompt"), clique: [traduzir("miniCopiadas")] },
    { ia: true, legenda: "videoPedir", campo: `📎 plano-de-ensino.pdf · ${traduzir("miniPedido")}`, botao: traduzir("miniEnviar"),
      entradas: [[traduzir("miniPedidoTexto"), [
        "materia;duracao;bimestre;conteudo;data_prova",
        `${calculo};anual;1;${traduzir("exemploConteudo1")};15/04/2027`,
        `${calculo};anual;1;${traduzir("exemploConteudo2")};15/04/2027`,
        `${algoritmos};1º semestre;1;${traduzir("exemploConteudo3")};`,
      ]]] },
    { aba: "materias", legenda: "videoImportar", botao: traduzir("importarArquivo"),
      clique: ["📄 disciplinas.csv", traduzir("miniResumo")], depois: traduzir("miniConfirmar") },
    { aba: "materias", legenda: "videoPronto", titulo: materias,
      clique: [`${calculo} · ${traduzir("anual")}`, `${algoritmos} · ${traduzir("semestre1")}`, `${traduzir("prova")}: ${calculo} · 15/04/2027`] },
  ];
}

// Quais passos do tutorial são vídeos, e as cenas de cada um
const VIDEOS = { tourVideo: criarCenas, tourIA: criarCenasDaIA };

function criarBloco(classe, texto = "") {
  const bloco = criarElemento("div", texto);
  bloco.className = classe;
  return bloco;
}

// Monta a telinha: menu à esquerda, conteúdo à direita e o cursor por cima
function desenharCena(cena) {
  const nomes = { geral: "visaoGeral", foco: "foco", rotina: "rotina", materias: "materias", tarefas: "provasENotas" };
  const menu = criarBloco("mini-menu");
  menu.append(...Object.entries(nomes).map(([aba, texto]) => criarBloco(aba === cena.aba ? "atual" : "", traduzir(texto))));

  const palco = criarBloco("mini-palco");
  palco.append(criarBloco("mini-titulo", traduzir(cena.ia ? "miniAssistente" : nomes[cena.aba])));

  const partes = { campo: null, botao: null, lista: criarBloco("mini-lista"), relogio: null };
  if (cena.campo) {
    partes.campo = criarBloco("mini-campo");
    palco.append(criarBloco("mini-rotulo", cena.campo), partes.campo);
  }
  if (cena.relogio) {
    partes.relogio = criarBloco("mini-relogio", "00:00");
    palco.append(partes.relogio);
  }
  if (cena.botao) {
    partes.botao = criarBloco("mini-botao", cena.botao);
    palco.append(partes.botao);
  }
  if (cena.resumo) {
    partes.lista.className = "mini-resumo";
    partes.lista.append(...cena.resumo.map(([nome, valor]) => {
      const cartao = criarBloco("");
      cartao.append(criarElemento("span", nome), criarElemento("strong", valor));
      return cartao;
    }));
  }
  palco.append(partes.lista);

  const cursor = pegarElemento("tour-cursor");
  pegarElemento("tela-video").replaceChildren(...(cena.ia ? [palco, cursor] : [menu, palco, cursor])); // a IA não faz parte do app
  return partes;
}

async function apontar(elemento, rodada) {
  const tela = pegarElemento("tela-video").getBoundingClientRect();
  const lugar = elemento.getBoundingClientRect();
  const cursor = pegarElemento("tour-cursor");
  cursor.style.left = `${lugar.left - tela.left + lugar.width / 2}px`;
  cursor.style.top = `${lugar.top - tela.top + lugar.height / 2}px`;
  await esperar(900, rodada);
}

async function clicar(botao, rodada) {
  await apontar(botao, rodada);
  botao.className = "mini-botao clicado";
  await esperar(350, rodada);
  botao.className = "mini-botao";
}

async function rodarVideo() {
  const rodada = rodadaDoVideo;
  const cenas = VIDEOS[PASSOS_DO_TUTORIAL[passoDoTutorial][1]]();
  const andamento = pegarElemento("andamento-video");
  andamento.max = cenas.length;
  andamento.value = 0;
  try {
    for (const [indice, cena] of cenas.entries()) {
      const partes = desenharCena(cena);
      legendaDoVideo = cena.legenda;
      atualizarTutorial();
      await esperar(800, rodada);

      for (const [texto, resultado] of cena.entradas ?? []) {
        await apontar(partes.campo, rodada);
        partes.campo.textContent = "";
        for (const letra of texto) {
          partes.campo.textContent += letra;
          await esperar(110, rodada);
        }
        await clicar(partes.botao, rodada);
        partes.campo.textContent = "";
        partes.lista.append(...[resultado].flat().map((linha) => criarBloco("mini-item", linha)));
      }
      if (cena.clique) {
        if (partes.botao) await clicar(partes.botao, rodada);
        for (const linha of cena.clique) {
          partes.lista.append(criarBloco("mini-item", linha));
          await esperar(600, rodada);
        }
        if (cena.depois) {
          partes.botao.textContent = cena.depois;
          await clicar(partes.botao, rodada);
        }
      }
      if (cena.relogio) {
        await clicar(partes.botao, rodada);
        partes.botao.textContent = traduzir("pararSalvar");
        for (const minutos of ["05:00", "10:00", "15:00", "20:00", "25:00"]) {
          await esperar(450, rodada);
          partes.relogio.textContent = minutos;
        }
        await clicar(partes.botao, rodada);
        partes.lista.append(criarBloco("mini-item", `${traduzir("exemploMateria1")} · 25min ${traduzir("cumprido")}`));
      }
      await esperar(1600, rodada);
      andamento.value = indice + 1;
    }
    videoTerminou = true;
    legendaDoVideo = "videoFim";
    atualizarTutorial();
  } catch (erro) {
    if (rodada === rodadaDoVideo) throw erro; // um erro de verdade, e não a troca de passo
  }
}

function abrirTutorial() {
  editandoTela = false;
  passoDoTutorial = 0; // antes de tudo, para nada do exemplo ser gravado
  prepararDemonstracao();
  pegarElemento("tutorial").showModal();
  mostrarPasso(0);
}

function fecharTutorial() {
  if (passoDoTutorial === null) return;
  pararVideo();
  materiasAbertas.clear();
  sugestao = null;
  passoDoTutorial = null;
  pegarElemento("tutorial").close();
  estado = carregarDados(); // volta aos seus dados
  estado.tutorialVisto = true;
  window.history.replaceState(null, "", "#geral");
  mostrarAba();
  salvarDados();
}

function atualizarTutorial() {
  pegarElemento("btn-tutorial").title = traduzir("reverTutorial");
  pegarElemento("btn-tutorial").setAttribute("aria-label", traduzir("reverTutorial"));
  if (passoDoTutorial === null) return;

  const ultimo = passoDoTutorial === PASSOS_DO_TUTORIAL.length - 1;
  const [, chave] = PASSOS_DO_TUTORIAL[passoDoTutorial];
  pegarElemento("tour-contador").textContent = traduzir("passoDe", {
    n: passoDoTutorial + 1, total: PASSOS_DO_TUTORIAL.length,
  });
  pegarElemento("tour-titulo").textContent = traduzir(`${chave}Titulo`);
  pegarElemento("tour-texto").textContent = traduzir(legendaDoVideo || `${chave}Texto`);
  // A própria tela do vídeo é o botão: o símbolo no meio só aparece quando está parado
  const botaoDoVideo = pegarElemento("tour-video");
  const acao = traduzir(videoTerminou ? "verDeNovo" : videoPausado ? "continuar" : "pausar");
  botaoDoVideo.title = acao;
  botaoDoVideo.setAttribute("aria-label", acao);
  botaoDoVideo.classList.toggle("parado", videoPausado || videoTerminou);
  botaoDoVideo.classList.toggle("fim", videoTerminou);
  pegarElemento("tour-proximo").textContent = traduzir(ultimo ? "comecarAUsar" : "proximo");
  pegarElemento("tour-voltar").hidden = passoDoTutorial === 0;
  pegarElemento("tour-pular").hidden = ultimo;
}

/* ---------- Organizar os blocos da tela ---------- */

// A ordem original é lida do HTML, antes de aplicar a sua
const AREAS = [...document.querySelectorAll("[data-area]")];
const blocosDaArea = (area) => [...area.children].filter((filho) => filho.dataset.bloco);
const ORDEM_PADRAO = Object.fromEntries(AREAS.map((area) => [area.dataset.area, blocosDaArea(area).map((b) => b.dataset.bloco)]));

// estado.disposicao guarda, para cada área, os nomes dos blocos na ordem escolhida
function aplicarDisposicao() {
  const disposicao = estado.disposicao ?? ORDEM_PADRAO;

  for (const area of AREAS) {
    const nomes = Array.isArray(disposicao[area.dataset.area]) ? disposicao[area.dataset.area] : [];
    const blocos = nomes.map((nome) => document.querySelector(`[data-bloco="${CSS.escape(String(nome))}"]`)).filter(Boolean);
    const atuais = blocosDaArea(area);
    // Só mexe no que mudou, para não tirar o cursor do campo em que você está digitando
    if (blocos.some((bloco, i) => atuais[i] !== bloco)) area.append(...blocos);
  }

  // Na Rotina, o celular só segue a ordem do HTML se você tiver mudado os blocos dela
  pegarElemento("aba-rotina").dataset.propria = String(["rotina-1", "rotina-2"].some(
    (area) => disposicao[area] && String(disposicao[area]) !== String(ORDEM_PADRAO[area])
  ));
}

function salvarDisposicao() {
  estado.disposicao = Object.fromEntries(
    AREAS.map((area) => [area.dataset.area, blocosDaArea(area).map((bloco) => bloco.dataset.bloco)])
  );
  salvarDados();
}

/* Organização livre: em telas largas, cada bloco vai para onde você quiser, sem sobrepor outro.
   estado.livre guarda { aba: { nomeDoBloco: { x, y, w } } }, com x e y medidos a partir do canto da aba */

const PASSO = 24; // pixels a cada clique nas setas
const ESPACO = 16; // distância mínima entre dois blocos
const LARGURA_MINIMA_DO_BLOCO = 320;
const BORDA = 14; // faixa de cada lado que serve para mudar a largura
const telaLarga = () => window.innerWidth >= 768; // no celular os blocos ficam em uma coluna

const abaAtual = () => document.querySelector(".aba:not([hidden])");
const blocosVisiveis = (aba) => [...aba.querySelectorAll("[data-bloco]")].filter((bloco) => !bloco.hidden);

// Até onde os blocos podem ir sem sair da tela nem passar por baixo da barra lateral
function areaLivre(aba) {
  const { left, width } = aba.getBoundingClientRect();
  const barra = document.querySelector("nav").getBoundingClientRect();
  return { minimo: barra.right + 8 - left, maximo: document.documentElement.clientWidth - 8 - left, natural: width };
}

function ajustarPosicao(posicao, area) {
  const w = Math.min(area.maximo - area.minimo, Math.max(Math.min(LARGURA_MINIMA_DO_BLOCO, area.natural), posicao.w));
  return {
    w: Math.round(w),
    x: Math.round(Math.min(area.maximo - w, Math.max(area.minimo, posicao.x))),
    y: Math.round(Math.max(0, posicao.y)),
  };
}

// Coloca os blocos nas posições pedidas; quem encostaria em outro desce até haver espaço.
// "fixo" é o bloco que você está movendo: ele fica onde você deixou e os outros abrem caminho
function posicionar(aba, posicoes, fixo) {
  const area = areaLivre(aba);
  const exemplo = aba.querySelector(".exemplo");
  const topo = exemplo?.offsetHeight ? exemplo.offsetHeight + ESPACO : 0;

  const itens = blocosVisiveis(aba).map((bloco) => {
    const salvo = posicoes[bloco.dataset.bloco];
    // Um bloco sem posição (como lembretes que acabaram de surgir) entra no alto
    const pedido = salvo ?? { x: 0, y: 0, w: area.natural };
    const posicao = ajustarPosicao(pedido, area);
    bloco.style.width = `${posicao.w}px`;
    return { bloco, ...posicao, h: bloco.offsetHeight, ordem: bloco === fixo ? 0 : salvo ? 2 : 1 };
  });
  itens.sort((a, b) => (a.ordem === 0 ? -1 : b.ordem === 0 ? 1 : a.y - b.y || a.ordem - b.ordem || a.x - b.x));

  const colocados = [];
  for (const item of itens) {
    let batida;
    do {
      batida = colocados.find((outro) =>
        item.x < outro.x + outro.w + ESPACO && outro.x < item.x + item.w + ESPACO &&
        item.y < outro.y + outro.h + ESPACO && outro.y < item.y + item.h + ESPACO
      );
      if (batida) item.y = batida.y + batida.h + ESPACO;
    } while (batida);
    colocados.push(item);
    item.bloco.style.left = `${item.x}px`;
    item.bloco.style.top = `${item.y + topo}px`;
  }
  aba.style.height = `${topo + Math.max(0, ...colocados.map((item) => item.y + item.h))}px`;
  return Object.fromEntries(colocados.map((item) => [item.bloco.dataset.bloco, { x: item.x, y: item.y, w: item.w }]));
}

// Onde os blocos estão agora na tela: o ponto de partida do primeiro movimento
function medirPosicoes(aba) {
  const origem = aba.getBoundingClientRect();
  const exemplo = aba.querySelector(".exemplo");
  const topo = exemplo?.offsetHeight ? exemplo.offsetHeight + ESPACO : 0;
  return Object.fromEntries(blocosVisiveis(aba).map((bloco) => {
    const r = bloco.getBoundingClientRect();
    return [bloco.dataset.bloco, { x: Math.round(r.left - origem.left), y: Math.round(r.top - origem.top - topo), w: Math.round(r.width) }];
  }));
}

const posicoesDe = (aba) => ({ ...(estado.livre?.[aba.id] ?? medirPosicoes(aba)) });

function salvarPosicoes(aba, posicoes) {
  estado.livre = { ...estado.livre, [aba.id]: { ...estado.livre?.[aba.id], ...posicoes } };
  salvarDados();
}

// Refaz a organização da aba aberta (o que não foi mexido segue o desenho original)
function aplicarPosicoes() {
  const aba = abaAtual();
  for (const outra of document.querySelectorAll(".aba")) {
    const livre = telaLarga() && Boolean(estado.livre?.[outra.id]);
    outra.classList.toggle("livre", livre);
    if (livre) continue;
    outra.style.height = "";
    for (const bloco of outra.querySelectorAll("[data-bloco]")) bloco.style.left = bloco.style.top = bloco.style.width = "";
  }
  if (aba?.classList.contains("livre")) posicionar(aba, estado.livre[aba.id]);
}

// Move o bloco para o lado ou para cima e para baixo (setas da tela e do teclado)
function empurrar(bloco, dx, dy) {
  if (!telaLarga()) {
    if (dy) moverBloco(bloco, Math.sign(dy));
    return;
  }
  const aba = bloco.closest(".aba");
  const posicoes = posicoesDe(aba);
  const nome = bloco.dataset.bloco;
  aba.classList.add("livre");
  posicoes[nome] = { ...posicoes[nome], x: posicoes[nome].x + dx, y: Math.max(0, posicoes[nome].y + dy) };
  salvarPosicoes(aba, posicionar(aba, posicoes, bloco));
}

// De que lado do bloco está o ponteiro: -1 borda esquerda, 1 borda direita, 0 no meio
function bordaSob(bloco, x) {
  const { left, right } = bloco.getBoundingClientRect();
  if (x - left <= BORDA) return -1;
  return right - x <= BORDA ? 1 : 0;
}

// Durante a edição: arrastar pelo meio (ou pelo ⠿) move o bloco; pelas bordas, muda a largura
function ligarArrasto(bloco) {
  let gesto = null;
  bloco.onpointerdown = (evento) => {
    const naAlca = evento.target.closest(".alca");
    if (!telaLarga() || (evento.target.closest(".faixa-mover button") && !naAlca)) return;
    evento.preventDefault();
    const aba = bloco.closest(".aba");
    const posicoes = posicoesDe(aba);
    gesto = {
      aba, posicoes, inicio: posicoes[bloco.dataset.bloco], lado: naAlca ? 0 : bordaSob(bloco, evento.clientX),
      x: evento.pageX, y: evento.pageY, resultado: null,
    };
    aba.classList.add("livre");
    bloco.classList.add("arrastando");
    bloco.setPointerCapture(evento.pointerId);
    posicionar(aba, posicoes, bloco);
  };
  bloco.onpointermove = (evento) => {
    if (!gesto) {
      bloco.style.cursor = telaLarga() && bordaSob(bloco, evento.clientX) ? "col-resize" : "";
      return;
    }
    if (evento.clientY < 80) window.scrollBy(0, -16);
    else if (evento.clientY > window.innerHeight - 80) window.scrollBy(0, 16);

    const { inicio, lado } = gesto;
    const dx = evento.pageX - gesto.x;
    let novo = { x: inicio.x + dx, y: inicio.y + evento.pageY - gesto.y, w: inicio.w };
    if (lado) {
      const area = areaLivre(gesto.aba);
      const folga = lado < 0 ? inicio.x - area.minimo : area.maximo - inicio.x - inicio.w;
      const w = Math.min(inicio.w + folga, Math.max(Math.min(LARGURA_MINIMA_DO_BLOCO, area.natural), inicio.w + dx * lado));
      novo = { x: lado < 0 ? inicio.x + inicio.w - w : inicio.x, y: inicio.y, w };
    }
    gesto.resultado = posicionar(gesto.aba, { ...gesto.posicoes, [bloco.dataset.bloco]: novo }, bloco);
  };
  bloco.onpointerup = bloco.onpointercancel = () => {
    if (!gesto) return;
    const { aba, resultado } = gesto;
    gesto = null;
    bloco.classList.remove("arrastando");
    if (resultado) salvarPosicoes(aba, resultado);
    else aplicarPosicoes(); // só um clique: nada muda
  };
}

// "aba" é a página atual; sem ela, o app inteiro volta ao padrão. Seus dados não são tocados
function restaurarDisposicao(aba) {
  const areas = AREAS.filter((area) => !aba || area.closest(".aba") === aba);
  for (const area of areas) {
    area.append(...ORDEM_PADRAO[area.dataset.area].map((nome) => document.querySelector(`[data-bloco="${nome}"]`)));
  }

  if (aba) {
    delete estado.livre?.[aba.id];
    for (const area of areas) {
      if (estado.disposicao) estado.disposicao[area.dataset.area] = [...ORDEM_PADRAO[area.dataset.area]];
    }
  } else {
    delete estado.disposicao;
    delete estado.livre;
    delete estado.larguraLateral;
  }
  salvarDados();
}

// Sobe ou desce um bloco; na aba com duas colunas, passa de uma para a outra
function moverBloco(bloco, passo) {
  const area = bloco.parentElement;
  const vizinhas = AREAS.filter((outra) => outra.closest(".aba") === area.closest(".aba"));
  const blocos = blocosDaArea(area).filter((b) => !b.hidden);
  const alvo = blocos[blocos.indexOf(bloco) + passo];

  if (alvo) {
    if (passo < 0) alvo.before(bloco);
    else alvo.after(bloco);
  } else {
    const destino = vizinhas[vizinhas.indexOf(area) + passo];
    if (!destino) return;
    if (passo < 0) destino.append(bloco);
    else destino.prepend(bloco);
  }
  salvarDisposicao();
}

function criarBotaoDeMover(classe, simbolo, rotulo) {
  const botao = criarElemento("button", simbolo);
  botao.type = "button";
  botao.className = classe;
  botao.dataset.rotulo = rotulo;
  return botao;
}

// A faixa que aparece no topo de cada bloco durante a edição
function criarFaixaDeMover(bloco) {
  const alca = criarBotaoDeMover("alca", "⠿", "arrastar");
  const botoes = [["↑", "moverAntes"], ["↓", "moverDepois"], ["←", "moverEsquerda"], ["→", "moverDireita"]].map(
    ([simbolo, rotulo], i) => criarBotaoDeMover(i < 2 ? "seta" : "seta lado", simbolo, rotulo)
  );
  const DIRECOES = [[0, -PASSO], [0, PASSO], [-PASSO, 0], [PASSO, 0]];
  botoes.forEach((botao, i) => {
    botao.onclick = () => {
      empurrar(bloco, ...DIRECOES[i]);
      botao.focus();
    };
  });

  // Pelo teclado, com o ⠿ selecionado, as setas fazem o mesmo
  alca.onkeydown = (evento) => {
    const i = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].indexOf(evento.key);
    if (i < 0) return;
    evento.preventDefault();
    empurrar(bloco, ...DIRECOES[i]);
    alca.focus();
  };

  // Arrastar com o mouse ou com o dedo
  let arrastando = false;
  alca.onpointerdown = (evento) => {
    if (telaLarga()) return; // em telas largas quem cuida é o arrasto do bloco
    evento.preventDefault();
    alca.setPointerCapture(evento.pointerId);
    arrastando = true;
    bloco.classList.add("arrastando");
  };
  alca.onpointermove = (evento) => {
    if (!arrastando) return;
    // Rola a página quando o dedo ou o mouse chega perto das bordas
    if (evento.clientY < 80) window.scrollBy(0, -16);
    else if (evento.clientY > window.innerHeight - 80) window.scrollBy(0, 16);

    const sob = document.elementFromPoint(evento.clientX, evento.clientY);
    const aba = bloco.closest(".aba");
    const alvo = sob?.closest("[data-bloco]");
    if (alvo && alvo !== bloco && alvo.closest(".aba") === aba) {
      const { top, height } = alvo.getBoundingClientRect();
      if (evento.clientY < top + height / 2) alvo.before(bloco);
      else alvo.after(bloco);
    } else if (!alvo) {
      const coluna = sob?.closest(".coluna");
      if (coluna && coluna.closest(".aba") === aba && coluna !== bloco.parentElement) coluna.append(bloco);
    }
    // Ao mudar o bloco de lugar o navegador pode soltar o ponteiro; segura de novo
    if (!alca.hasPointerCapture(evento.pointerId)) alca.setPointerCapture(evento.pointerId);
  };
  alca.onpointerup = alca.onpointercancel = () => {
    if (!arrastando) return;
    arrastando = false;
    bloco.classList.remove("arrastando");
    salvarDisposicao();
  };

  const faixa = document.createElement("div");
  faixa.className = "faixa-mover";
  faixa.append(alca, ...botoes);
  return faixa;
}

function atualizarEdicao() {
  const botao = pegarElemento("btn-editar-tela");
  botao.title = traduzir("editarTela");
  botao.setAttribute("aria-label", traduzir("editarTela"));
  botao.setAttribute("aria-pressed", String(editandoTela));
  pegarElemento("barra-edicao").hidden = !editandoTela;
  document.documentElement.dataset.editando = String(editandoTela);

  for (const bloco of document.querySelectorAll("[data-bloco]")) {
    const faixa = bloco.querySelector(":scope > .faixa-mover");
    if (editandoTela && !faixa) {
      bloco.prepend(criarFaixaDeMover(bloco)); // só aparece no celular
      ligarArrasto(bloco);
      // Sem botões na tela larga, o teclado move o bloco selecionado
      bloco.tabIndex = 0;
      bloco.onkeydown = (evento) => {
        const direcao = { ArrowUp: [0, -PASSO], ArrowDown: [0, PASSO], ArrowLeft: [-PASSO, 0], ArrowRight: [PASSO, 0] }[evento.key];
        if (!direcao || evento.target !== bloco || !telaLarga()) return;
        evento.preventDefault();
        empurrar(bloco, ...direcao);
        bloco.focus();
      };
    } else if (!editandoTela && faixa) {
      faixa.remove();
      bloco.onpointerdown = bloco.onpointermove = bloco.onpointerup = bloco.onpointercancel = null;
      bloco.style.cursor = "";
      bloco.onkeydown = null;
      bloco.removeAttribute("tabindex");
    }
  }
  for (const item of document.querySelectorAll(".faixa-mover button")) {
    item.setAttribute("aria-label", traduzir(item.dataset.rotulo));
    item.title = traduzir(item.dataset.rotulo);
  }
}

function alternarEdicao(ligar) {
  editandoTela = ligar;
  atualizarTela();
}

/* ---------- Importar matérias de um arquivo CSV ---------- */

const MODELO_CSV = [
  "materia;duracao;bimestre;conteudo;data_prova",
  "Cálculo II;1º semestre;1;Integrais por partes;15/04/2027",
  "Cálculo II;1º semestre;1;Séries numéricas;15/04/2027",
  "Física I;anual;1;Cinemática;",
].join("\n");

// Aceita ; ou , como separador (depende da planilha) e campos entre aspas
function lerCSV(texto) {
  const limpo = texto.replace(/^\uFEFF/, "");
  const separador = limpo.split("\n")[0].includes(";") ? ";" : ",";
  const linhas = [[""]];
  let entreAspas = false;
  for (let i = 0; i < limpo.length; i++) {
    const letra = limpo[i];
    const linha = linhas[linhas.length - 1];
    if (letra === '"') {
      if (entreAspas && limpo[i + 1] === '"') linha[linha.length - 1] += limpo[++i];
      else entreAspas = !entreAspas;
    } else if (letra === separador && !entreAspas) linha.push("");
    else if (letra === "\n" && !entreAspas) linhas.push([""]);
    else if (letra !== "\r") linha[linha.length - 1] += letra;
  }
  return linhas.map((linha) => linha.map((campo) => campo.trim()));
}

const semAcento = (texto) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function lerDuracao(texto) {
  const valor = semAcento(texto).replace(/[º°.]/g, "").replace(/\s+/g, " ");
  if (["", "anual", "full year"].includes(valor)) return "anual";
  if (["1 semestre", "s1"].includes(valor)) return "s1";
  if (["2 semestre", "s2"].includes(valor)) return "s2";
  return null;
}

// "15/04/2027" ou "2027-04-15"; devolve null se a data não existir
function lerData(texto) {
  const br = texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const iso = br ? `${br[3]}-${br[2].padStart(2, "0")}-${br[1].padStart(2, "0")}` : texto;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const data = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === iso ? iso : null;
}

// Calcula o que o arquivo acrescentaria, sem mudar nada ainda
function prepararImportacao(texto) {
  const [cabecalho, ...linhas] = lerCSV(texto);
  const nomes = cabecalho.map((nome) => semAcento(nome).replace(/\s+/g, "_"));
  const coluna = Object.fromEntries(
    ["materia", "duracao", "bimestre", "conteudo", "data_prova"].map((nome) => [nome, nomes.indexOf(nome)])
  );
  if (coluna.materia < 0) return { erros: [traduzir("csvSemColuna")] };

  const novo = { materias: [], duracoes: {}, conteudos: [], provas: [] };
  const erros = [];
  const igual = (a, b) => a.toLowerCase() === b.toLowerCase();

  linhas.forEach((linha, indice) => {
    if (linha.every((campo) => !campo)) return;
    const campo = (nome) => linha[coluna[nome]] ?? "";
    const errar = (chave) => erros.push(traduzir("csvLinha", { linha: indice + 2, erro: traduzir(chave) }));

    const nome = campo("materia");
    if (!nome || nome.length > 40) return errar("csvErroMateria");
    const duracao = lerDuracao(campo("duracao"));
    if (!duracao) return errar("csvErroDuracao");

    let materia = [...estado.materias, ...novo.materias].find((m) => igual(m, nome));
    if (!materia) {
      materia = nome;
      novo.materias.push(materia);
      novo.duracoes[materia] = duracao;
    }

    const bimestre = Number(campo("bimestre").replace(/\D/g, "")) || undefined;
    const permitidos = { s1: [1, 2], s2: [3, 4] }[novo.duracoes[materia] ?? duracaoDa(materia)] ?? BIMESTRES;
    const titulo = campo("conteudo");
    const escrita = campo("data_prova");
    if ((campo("bimestre") || titulo || escrita) && !permitidos.includes(bimestre)) return errar("csvErroBimestre");
    if (titulo.length > 80) return errar("csvErroConteudo");
    const prazo = escrita ? lerData(escrita) : "";
    if (prazo === null) return errar("csvErroData");

    const mesmo = (c) => c.materia === materia && c.bimestre === bimestre && igual(c.titulo, titulo);
    if (titulo && !estado.conteudos.some(mesmo) && !novo.conteudos.some(mesmo)) {
      novo.conteudos.push({ materia, titulo, bimestre });
    }
    // Uma prova que já existe nunca é remarcada pela importação
    const mesmaProva = (p) => p.materia === materia && p.bimestre === bimestre;
    if (prazo && !provaDoBimestre(materia, bimestre) && !novo.provas.some(mesmaProva)) {
      novo.provas.push({ materia, bimestre, prazo });
    }
  });
  return { ...novo, erros };
}

function importarCSV(texto) {
  const novo = prepararImportacao(texto);
  if (novo.erros.length) {
    return alert(`${traduzir("csvNadaImportado")}\n\n${novo.erros.slice(0, 8).join("\n")}`);
  }
  const { materias, conteudos, provas } = novo;
  if (!materias.length && !conteudos.length && !provas.length) return alert(traduzir("csvNadaNovo"));
  const resumo = traduzir("csvConfirmar", {
    materias: materias.length, conteudos: conteudos.length, provas: provas.length,
  });
  if (!confirm(resumo)) return;

  estado.materias.push(...materias);
  Object.assign(estado.duracoes, novo.duracoes);
  let id = Date.now();
  for (const conteudo of conteudos) estado.conteudos.push({ id: id++, ...conteudo, estudado: false });
  for (const prova of provas) {
    estado.tarefas.push({ id: id++, tipo: "prova", titulo: nomeDoBimestre(prova.bimestre), ...prova, concluida: false });
  }
  salvarDados();
}

// Excel no Windows costuma salvar CSV em outra codificação
async function lerTextoDoArquivo(arquivo) {
  const bytes = await arquivo.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

function baixarModelo() {
  // O \uFEFF no começo faz o Excel mostrar os acentos
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF" + MODELO_CSV], { type: "text/csv" }));
  link.download = "modelo-disciplinas.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

/* ---------- Instruções para uma IA gerar o CSV ---------- */

// O mesmo texto serve para copiar como prompt e para baixar como skill
const INSTRUCOES_PARA_IA = `Transforme o material que eu enviar (plano de ensino, calendário, foto ou texto) em um arquivo CSV para o app Controle de Estudos.

Formato:
- Primeira linha, exatamente: materia;duracao;bimestre;conteudo;data_prova
- Uma linha para cada conteúdo, separando as colunas com ponto e vírgula.
- materia: nome da disciplina, com no máximo 40 caracteres.
- duracao: anual, 1º semestre (bimestres 1 e 2) ou 2º semestre (bimestres 3 e 4).
- bimestre: um número de 1 a 4.
- conteudo: um tópico curto, com no máximo 80 caracteres.
- data_prova: dia/mês/ano da prova daquele bimestre, como 15/04/2027.
- Se um campo tiver ponto e vírgula ou aspas, coloque-o entre aspas.

Regras:
- Não invente nada. Se uma data ou um conteúdo não estiver no material, deixe o campo vazio.
- Se não souber o bimestre ou a duração de uma matéria, pergunte antes de gerar.
- Entregue o CSV em um bloco de código (ou como arquivo disciplinas.csv).
- Depois do CSV, liste o que ficou vazio ou duvidoso para eu conferir.
`;

const SKILL_PARA_IA = `---
name: gerar-csv-estudos
description: Gera o arquivo CSV de matérias, conteúdos e provas para o app Controle de Estudos. Use quando pedirem para preparar um plano de ensino, calendário ou lista de disciplinas para o app de estudos.
---

# Gerar CSV para o Controle de Estudos

${INSTRUCOES_PARA_IA}`;

async function copiarInstrucoes() {
  try {
    await navigator.clipboard.writeText(INSTRUCOES_PARA_IA);
    alert(traduzir("instrucoesCopiadas"));
  } catch {
    // Sem permissão para copiar: mostra o texto já selecionável
    window.prompt(traduzir("copieManualmente"), INSTRUCOES_PARA_IA);
  }
}

function baixarSkill() {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([SKILL_PARA_IA], { type: "text/markdown" }));
  link.download = "SKILL.md";
  link.click();
  URL.revokeObjectURL(link.href);
}

/* ---------- Backup ---------- */

function atualizarAvisoDeBackup() {
  const data = estado.ultimoBackup;
  let texto = traduzir("nuncaFezBackup");
  if (data === formatarDataLocal()) texto = traduzir("backupHoje");
  else if (data) texto = traduzir("ultimoBackupEm", { data: formatarDataParaTela(data) });
  pegarElemento("ultimo-backup").textContent = texto;
}

function baixarBackup() {
  estado.ultimoBackup = formatarDataLocal();
  salvarDados();
  const arquivo = new Blob([JSON.stringify(estado, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(arquivo);
  link.download = `estudos-${estado.ultimoBackup}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

// Devolve os dados do arquivo, ou null se ele não tiver o formato do app
function lerBackup(texto) {
  const ehObjeto = (valor) => Boolean(valor) && typeof valor === "object" && !Array.isArray(valor);
  try {
    const lido = JSON.parse(texto);
    if (!ehObjeto(lido) || !Array.isArray(lido.materias) || !Array.isArray(lido.sessoes)) return null;

    const dados = { ...criarDadosIniciais(), ...lido, timer: null }; // um cronômetro antigo não volta a contar
    const listas = ["sessoes", "conteudos", "rotina", "tarefas"];
    const valido =
      dados.materias.every((materia) => typeof materia === "string") &&
      listas.every((nome) => Array.isArray(dados[nome]) && dados[nome].every(ehObjeto)) &&
      [dados.duracoes, dados.notas, dados.dispensados].every(ehObjeto) &&
      Array.isArray(dados.dispensados.chaves);
    return valido ? dados : null;
  } catch {
    return null;
  }
}

function restaurarBackup(texto) {
  const dados = lerBackup(texto);
  if (!dados) return alert(traduzir("backupInvalido"));
  if (!confirm(traduzir("confirmarRestaurar"))) return;

  estado = dados;
  sugestao = null;
  materiaEmEdicao = "";
  pausaTerminou = false;
  salvarDados();
  alert(traduzir("backupRestaurado"));
}

/* ---------- Largura da barra lateral ---------- */

const LARGURA_PADRAO = 208; // em pixels
const LARGURA_SO_ICONES = 72;
const LARGURA_MAXIMA = 320;

// Abaixo de 150 px os nomes não cabem, então a barra mostra só os ícones
function ajustarLargura(pixels) {
  if (pixels < 150) return LARGURA_SO_ICONES;
  return Math.min(LARGURA_MAXIMA, Math.round(pixels));
}

function aplicarLargura(largura) {
  const raiz = document.documentElement;
  raiz.style.setProperty("--largura-lateral", `${largura}px`);
  raiz.dataset.lateral = largura === LARGURA_SO_ICONES ? "icones" : "completa";
  pegarElemento("puxador").setAttribute("aria-valuenow", largura);
}

function atualizarBarraLateral() {
  aplicarLargura(estado.larguraLateral ?? LARGURA_PADRAO);
  const puxador = pegarElemento("puxador");
  puxador.title = traduzir("ajustarLateral");
  puxador.setAttribute("aria-label", traduzir("ajustarLateral"));
}

function salvarLargura(largura) {
  estado.larguraLateral = ajustarLargura(largura);
  salvarDados();
}

function ligarPuxador() {
  const puxador = pegarElemento("puxador");
  let largura = null; // só tem valor enquanto você está arrastando

  puxador.onpointerdown = (evento) => {
    evento.preventDefault(); // evita selecionar o texto da página
    puxador.setPointerCapture(evento.pointerId); // continua recebendo o movimento fora do botão
    largura = estado.larguraLateral ?? LARGURA_PADRAO;
  };
  puxador.onpointermove = (evento) => {
    if (largura === null) return;
    largura = ajustarLargura(evento.clientX - 12); // a barra começa a 12 px da borda
    aplicarLargura(largura);
  };
  puxador.onpointerup = puxador.onpointercancel = () => {
    if (largura === null) return;
    const final = largura;
    largura = null;
    salvarLargura(final);
  };
  puxador.ondblclick = () => salvarLargura(LARGURA_PADRAO);
  // Também funciona pelo teclado, com as setas
  puxador.onkeydown = (evento) => {
    const passo = { ArrowLeft: -16, ArrowRight: 16 }[evento.key];
    if (!passo) return;
    evento.preventDefault();
    const atual = estado.larguraLateral ?? LARGURA_PADRAO;
    salvarLargura(atual === LARGURA_SO_ICONES && passo > 0 ? 150 : atual + passo);
  };
}

/* ---------- Abas ---------- */

// A aba aberta fica no fim do endereço (ex.: index.html#tarefas),
// por isso continua a mesma ao recarregar e o botão "voltar" funciona
function mostrarAba() {
  const links = [...document.querySelectorAll("nav a")];
  const pedida = window.location.hash.slice(1); // tira o "#"
  const atual = links.some((link) => link.dataset.aba === pedida) ? pedida : "geral";

  for (const link of links) {
    const nome = link.dataset.aba;
    pegarElemento(`aba-${nome}`).hidden = nome !== atual;
    if (nome === atual) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

/* ---------- Cronômetro ---------- */

function atualizarControlesDoTimer() {
  const caixaDeMateria = pegarElemento("materia-timer");
  const caixaDeModo = pegarElemento("modo-timer");
  const fase = estado.timer?.fase;

  let textoDoBotao = "iniciar";
  if (estado.timer) textoDoBotao = fase === "pausa" ? "pularPausa" : "pararSalvar";
  pegarElemento("btn-timer").textContent = traduzir(textoDoBotao);

  let aviso = "";
  if (fase === "foco") aviso = traduzir("faseFoco");
  else if (fase === "pausa") aviso = traduzir("fasePausa");
  else if (pausaTerminou) aviso = traduzir("fimDaPausa");
  pegarElemento("fase-timer").textContent = aviso;

  caixaDeModo.value = estado.modoTimer;
  caixaDeModo.disabled = Boolean(estado.timer);
  caixaDeMateria.disabled = Boolean(estado.timer);
  if (estado.timer) caixaDeMateria.value = estado.timer.materia;
  pegarElemento("relogio").classList.toggle("em-pausa", fase === "pausa");
  // Marca a aba "Foco" enquanto o cronômetro está rodando
  document.querySelector('[data-aba="foco"]').classList.toggle("rodando", Boolean(estado.timer));
  atualizarRelogio();
}

function segundosDesde(inicio) {
  return Math.floor((Date.now() - inicio) / 1000);
}

// Calcula a partir do horário de início, então continua certo mesmo se a página for recarregada
function atualizarRelogio() {
  const duracao = duracaoDaFase(estado.timer?.fase);
  let totalSegundos = estado.timer ? segundosDesde(estado.timer.inicio) : 0;
  if (estado.timer && duracao) totalSegundos = Math.max(0, duracao - totalSegundos);
  if (!estado.timer && estado.modoTimer === "pomodoro") totalSegundos = SEGUNDOS_DE_FOCO;
  const horas = Math.floor(totalSegundos / 3600);
  const minutos = Math.floor(totalSegundos / 60) % 60;
  const segundos = totalSegundos % 60;

  pegarElemento("relogio").textContent = [horas, minutos, segundos]
    .map((numero) => String(numero).padStart(2, "0"))
    .join(":");
}

// O modo livre não tem duração definida
function duracaoDaFase(fase) {
  if (fase === "foco") return SEGUNDOS_DE_FOCO;
  if (fase === "pausa") return SEGUNDOS_DE_PAUSA;
  return 0;
}

function tocarAviso() {
  if (!audio) return;
  const som = audio.createOscillator();
  const volume = audio.createGain();
  volume.gain.value = 0.15;
  som.frequency.value = 660;
  som.connect(volume).connect(audio.destination);
  som.start();
  som.stop(audio.currentTime + 0.6);
}

// Passa do foco para a pausa, e da pausa para parado, quando o tempo acaba.
// O "while" resolve o caso de a página ter ficado fechada durante as duas etapas
function verificarPomodoro() {
  const acabou = () => {
    const duracao = duracaoDaFase(estado.timer?.fase);
    return duracao > 0 && segundosDesde(estado.timer.inicio) >= duracao;
  };
  if (!acabou()) return;
  estado = carregarDados(); // outra aba pode já ter registrado este foco
  if (!acabou()) return atualizarTela();

  while (acabou()) {
    const { materia, inicio, fase } = estado.timer;
    if (fase === "foco") {
      adicionarSessao(materia, formatarDataLocal(new Date(inicio)), SEGUNDOS_DE_FOCO);
      estado.timer = { materia, inicio: inicio + SEGUNDOS_DE_FOCO * 1000, fase: "pausa" };
    } else {
      estado.timer = null;
      pausaTerminou = true;
    }
  }
  tocarAviso();
  salvarDados();
}

// Executada a cada segundo
function tique() {
  verificarPomodoro();
  atualizarRelogio();
}

function iniciarTimer() {
  const materia = pegarElemento("materia-timer").value;
  if (!materia) return alert(traduzir("adicionePrimeiro"));
  const fase = estado.modoTimer === "pomodoro" ? "foco" : "livre";
  // O navegador só permite som depois de um clique, por isso o áudio é criado aqui
  if (fase === "foco" && window.AudioContext) {
    audio ??= new window.AudioContext();
    audio.resume();
  }
  pausaTerminou = false;
  estado.timer = { materia, inicio: Date.now(), fase };
  salvarDados();
}

function pararTimer() {
  const { materia, inicio, fase } = estado.timer;
  const segundos = segundosDesde(inicio);
  if (fase === "pausa") {
    // Pausa não conta como estudo
  } else if (segundos >= 60) {
    adicionarSessao(materia, formatarDataLocal(new Date(inicio)), segundos);
  } else {
    alert(traduzir("sessaoCurta"));
  }
  estado.timer = null;
  salvarDados();
}

/* ---------- Eventos (o que acontece quando o usuário faz algo) ---------- */

pegarElemento("btn-timer").onclick = () => {
  verificarPomodoro(); // fecha uma etapa que tenha acabado de terminar
  if (estado.timer) pararTimer();
  else iniciarTimer();
};

pegarElemento("modo-timer").onchange = (evento) => {
  estado.modoTimer = evento.target.value;
  pausaTerminou = false;
  salvarDados();
};

pegarElemento("form-materia").onsubmit = (evento) => {
  evento.preventDefault(); // impede a página de recarregar
  const nome = pegarElemento("nova-materia").value.trim();
  if (!nome) return;

  const jaExiste = estado.materias.some((materia) => materia.toLowerCase() === nome.toLowerCase());
  if (jaExiste) return alert(traduzir("materiaExiste"));

  estado.materias.push(nome);
  estado.duracoes[nome] = pegarElemento("duracao-materia").value || "anual";
  evento.target.reset();
  salvarDados();
};

pegarElemento("form-tarefa").onsubmit = (evento) => {
  evento.preventDefault();
  const titulo = pegarElemento("titulo-tarefa").value.trim();
  if (!titulo) return;

  estado.tarefas.push({
    id: Date.now(),
    tipo: pegarElemento("tipo-tarefa").value,
    titulo,
    materia: pegarElemento("materia-tarefa").value,
    prazo: pegarElemento("prazo-tarefa").value,
    concluida: false,
  });
  evento.target.reset();
  exigirDataDaProva();
  salvarDados();
};

// Prova precisa de data; em tarefa ela é opcional
function exigirDataDaProva() {
  pegarElemento("prazo-tarefa").required = pegarElemento("tipo-tarefa").value === "prova";
}
pegarElemento("tipo-tarefa").onchange = exigirDataDaProva;

pegarElemento("bimestre-atual").onchange = (evento) => {
  estado.bimestreAtual = Number(evento.target.value);
  bimestresAbertos.clear(); // o novo bimestre atual aparece aberto
  bimestreDoFormulario.clear();
  salvarDados();
};

function mudarMes(passo) {
  mesDoCalendario += passo;
  const agora = new Date();
  // Ao trocar de mês, abre o dia 1 dele (no mês atual, volta para hoje)
  diaEscolhido = mesDoCalendario
    ? formatarDataLocal(new Date(agora.getFullYear(), agora.getMonth() + mesDoCalendario, 1))
    : "";
  atualizarCalendario();
}
pegarElemento("btn-exportar-calendario").onclick = exportarCalendario;
pegarElemento("mes-anterior").onclick = () => mudarMes(-1);
pegarElemento("mes-seguinte").onclick = () => mudarMes(1);

for (const botao of document.querySelectorAll("[data-escolha-paleta]")) {
  botao.onclick = () => {
    estado.paleta = botao.dataset.escolhaPaleta;
    salvarDados();
  };
}

for (const botao of document.querySelectorAll("[data-escolha-fonte]")) {
  botao.onclick = () => {
    estado.fonte = botao.dataset.escolhaFonte;
    salvarDados();
  };
}

for (const botao of document.querySelectorAll("[data-escolha-fundo]")) {
  botao.onclick = () => {
    estado.fundo = botao.dataset.escolhaFundo;
    salvarDados();
  };
}

for (const botao of document.querySelectorAll("[data-escolha-tamanho]")) {
  botao.onclick = () => {
    estado.tamanho = botao.dataset.escolhaTamanho;
    salvarDados();
  };
}

pegarElemento("btn-editar-tela").onclick = () => alternarEdicao(!editandoTela);
pegarElemento("btn-concluir-edicao").onclick = () => alternarEdicao(false);
const perguntaDeRestaurar = pegarElemento("dialogo-restaurar");
pegarElemento("btn-restaurar-tela").onclick = () => perguntaDeRestaurar.showModal();
pegarElemento("btn-cancelar-restaurar").onclick = () => perguntaDeRestaurar.close();
for (const [id, soAPagina] of [["btn-restaurar-pagina", true], ["btn-restaurar-tudo", false]]) {
  pegarElemento(id).onclick = () => {
    perguntaDeRestaurar.close();
    restaurarDisposicao(soAPagina ? document.querySelector(".aba:not([hidden])") : null);
  };
}
pegarElemento("btn-tutorial").onclick = abrirTutorial;
pegarElemento("tour-pular").onclick = fecharTutorial;
pegarElemento("tour-voltar").onclick = () => mostrarPasso(passoDoTutorial - 1);
pegarElemento("tour-proximo").onclick = () => {
  if (passoDoTutorial === PASSOS_DO_TUTORIAL.length - 1) fecharTutorial();
  else mostrarPasso(passoDoTutorial + 1);
};
pegarElemento("tour-video").onclick = () => {
  if (videoTerminou) return mostrarPasso(passoDoTutorial);
  videoPausado = !videoPausado;
  atualizarTutorial();
};
pegarElemento("tutorial").onclose = fecharTutorial; // tecla Esc

pegarElemento("btn-modelo").onclick = baixarModelo;
pegarElemento("btn-copiar-prompt").onclick = copiarInstrucoes;
pegarElemento("btn-baixar-skill").onclick = baixarSkill;
pegarElemento("btn-importar").onclick = () => pegarElemento("arquivo-csv").click();
pegarElemento("arquivo-csv").onchange = async (evento) => {
  const arquivo = evento.target.files[0];
  if (!arquivo) return;
  importarCSV(await lerTextoDoArquivo(arquivo));
  evento.target.value = ""; // permite escolher o mesmo arquivo de novo
};

pegarElemento("btn-baixar-backup").onclick = baixarBackup;
pegarElemento("btn-restaurar-backup").onclick = () => pegarElemento("arquivo-backup").click();
pegarElemento("arquivo-backup").onchange = async (evento) => {
  const arquivo = evento.target.files[0];
  if (!arquivo) return;
  restaurarBackup(await arquivo.text());
  evento.target.value = ""; // permite escolher o mesmo arquivo de novo
};

pegarElemento("meta").onchange = (evento) => {
  const horas = Number(evento.target.value);
  if (horas > 0) estado.meta = horas;
  salvarDados();
};

for (const botao of document.querySelectorAll("[data-idioma]")) {
  botao.onclick = () => {
    estado.idioma = botao.dataset.idioma;
    pegarElemento("menu-idioma").open = false; // fecha o menu
    salvarDados();
  };
}

/* ---------- Menu de opções: edição, tema e idioma ---------- */
function mostrarOpcoes(aberto) {
  pegarElemento("lista-opcoes").hidden = !aberto;
  pegarElemento("btn-opcoes").setAttribute("aria-expanded", String(aberto));
  if (!aberto) {
    pegarElemento("menu-tema").open = false;
    pegarElemento("menu-idioma").open = false;
  }
}
pegarElemento("btn-opcoes").onclick = () => mostrarOpcoes(pegarElemento("lista-opcoes").hidden);
// Um de cada vez: abrir tema ou idioma encerra a edição, e ligar a edição fecha as caixinhas
// (entre tema e idioma, o name="menu" do HTML já fecha o outro)
for (const titulo of document.querySelectorAll("#lista-opcoes summary")) {
  titulo.addEventListener("click", () => {
    if (pegarElemento("btn-editar-tela").getAttribute("aria-pressed") === "true") {
      pegarElemento("btn-concluir-edicao").click();
    }
  });
}
pegarElemento("btn-editar-tela").addEventListener("click", () => {
  for (const menu of document.querySelectorAll("#lista-opcoes details")) menu.open = false;
});

// O grupo só fecha nos três pontinhos. Clicar fora fecha apenas as caixinhas de tema e idioma
document.addEventListener("pointerdown", (evento) => {
  for (const menu of document.querySelectorAll("#lista-opcoes details[open]")) {
    if (!menu.contains(evento.target)) menu.open = false;
  }
});

pegarElemento("btn-exemplo").onclick = () => {
  removerExemplo();
  salvarDados();
};

for (const botao of document.querySelectorAll("[data-escolha-tema]")) {
  botao.onclick = () => {
    estado.tema = botao.dataset.escolhaTema;
    pegarElemento("menu-tema").open = false; // fecha o menu
    salvarDados();
  };
}

pegarElemento("form-bloco").onsubmit = (evento) => {
  evento.preventDefault();
  const materia = pegarElemento("materia-bloco").value;
  if (!materia) return alert(traduzir("adicionePrimeiro"));

  estado.rotina.push({
    id: Date.now(),
    diaSemana: Number(pegarElemento("dia-bloco").value),
    materia,
    minutos: Math.round(Number(pegarElemento("minutos-bloco").value)),
  });
  salvarDados();
};

const caixasDeDias = criarCaixasDeDias();

pegarElemento("form-sugestao").onsubmit = (evento) => {
  evento.preventDefault();
  if (!estado.materias.length) return alert(traduzir("adicionePrimeiro"));
  const dias = caixasDeDias.filter(({ caixa }) => caixa.checked).map(({ caixa }) => Number(caixa.value));
  if (!dias.length) return alert(traduzir("escolhaUmDia"));

  sugestao = montarSugestao(dias, Math.round(Number(pegarElemento("minutos-sugestao").value)));
  atualizarPrevia();
};

pegarElemento("btn-usar-sugestao").onclick = () => {
  estado.rotina = sugestao.blocos.map((bloco, indice) => ({ id: Date.now() + indice, ...bloco }));
  sugestao = null;
  salvarDados();
};

pegarElemento("btn-cancelar-sugestao").onclick = () => {
  sugestao = null;
  atualizarPrevia();
};

pegarElemento("btn-pular-passos").onclick = () => {
  estado.guiaDispensado = true;
  salvarDados();
};

window.addEventListener("hashchange", mostrarAba);
window.addEventListener("hashchange", aplicarPosicoes);
window.addEventListener("resize", aplicarPosicoes);
// Se um bloco mudar de altura (ao abrir uma lista, por exemplo), os outros se ajustam
if (window.ResizeObserver) {
  const observador = new window.ResizeObserver(() => {
    if (!document.querySelector("[data-bloco].arrastando")) aplicarPosicoes();
  });
  document.querySelectorAll("[data-bloco]").forEach((bloco) => observador.observe(bloco));
}

// Mantém abas abertas sincronizadas para uma não sobrescrever a outra
window.addEventListener("storage", () => {
  if (passoDoTutorial !== null) return; // os dados são recarregados ao fechar o tutorial
  estado = carregarDados();
  atualizarTela();
});

/* ---------- Aviso de versão nova (só no site publicado) ---------- */

const ARQUIVOS_DO_APP = ["index.html", "app.js", "style.css"];
let versaoAberta = null; // conteúdo dos arquivos que estão rodando agora

// Junta o conteúdo dos arquivos. "modoDeCache" diz se o navegador pode usar a cópia guardada
async function lerArquivosDoApp(modoDeCache) {
  const textos = await Promise.all(
    ARQUIVOS_DO_APP.map(async (arquivo) => {
      const resposta = await fetch(arquivo, { cache: modoDeCache });
      if (!resposta.ok) throw new Error(`não consegui ler ${arquivo}`);
      return resposta.text();
    })
  );
  return textos.join("\n");
}

async function procurarVersaoNova() {
  try {
    // "force-cache" lê a cópia que o navegador acabou de usar para abrir a página
    versaoAberta ??= await lerArquivosDoApp("force-cache");
    // "no-cache" pergunta ao servidor se o arquivo mudou
    const versaoDoSite = await lerArquivosDoApp("no-cache");
    if (versaoDoSite !== versaoAberta) pegarElemento("aviso-versao").hidden = false;
  } catch {
    // Sem internet: tenta de novo mais tarde
  }
}

pegarElemento("btn-atualizar").onclick = () => window.location.reload();

// Abrindo o arquivo direto do computador (file://) não há o que comparar
if (window.location.protocol?.startsWith("http")) {
  procurarVersaoNova();
  setInterval(procurarVersaoNova, 5 * 60 * 1000); // a cada 5 minutos
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) procurarVersaoNova();
  });
}

/* ---------- Exportar para o Google Agenda e outros (arquivo .ics) ---------- */

const SEMANAS_DA_ROTINA = 52; // a rotina se repete por um ano

// Vírgula, ponto e vírgula e quebra de linha têm significado próprio no formato
const escaparICS = (texto) => String(texto).replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

// O formato pede linhas de no máximo 75 bytes; a continuação começa com um espaço
function dobrarLinha(linha) {
  const partes = [""];
  let bytes = 0;
  for (const letra of linha) {
    const tamanho = new TextEncoder().encode(letra).length;
    if (bytes + tamanho > 74) {
      partes.push("");
      bytes = 0;
    }
    partes[partes.length - 1] += letra;
    bytes += tamanho;
  }
  return partes.join("\r\n ");
}

// Horário sem fuso: vale o relógio de quem importa
const horarioICS = (data) => `${formatarDataLocal(data).replaceAll("-", "")}T${[data.getHours(), data.getMinutes()]
  .map((n) => String(n).padStart(2, "0")).join("")}00`;

function diaICS(prazo, somar = 0) {
  const data = new Date(`${prazo}T12:00:00`);
  data.setDate(data.getDate() + somar);
  return formatarDataLocal(data).replaceAll("-", "");
}

// Provas e tarefas em aberto (de hoje em diante) e, se pedida, a rotina semanal
function montarCalendario(comRotina, inicio) {
  const hoje = formatarDataLocal();
  const carimbo = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  const eventos = [];

  for (const item of estado.tarefas) {
    if (item.concluida || !item.prazo || item.prazo < hoje) continue;
    const nome = [traduzir(item.tipo === "prova" ? "prova" : "tarefa"), item.materia, item.titulo];
    eventos.push([
      `UID:item-${item.id}@controle-de-estudos`,
      `SUMMARY:${escaparICS(`${nome[0]}: ${nome.slice(1).filter(Boolean).join(" - ")}`)}`,
      `DTSTART;VALUE=DATE:${diaICS(item.prazo)}`,
      `DTEND;VALUE=DATE:${diaICS(item.prazo, 1)}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Lembrete", "TRIGGER:-P1D", "END:VALARM",
    ]);
  }

  if (comRotina) {
    const [hora, minuto] = inicio.split(":").map(Number);
    const ocupado = {}; // blocos do mesmo dia vêm um depois do outro
    for (const bloco of estado.rotina) {
      const comeco = new Date();
      comeco.setDate(comeco.getDate() + ((bloco.diaSemana - diaDaSemana(comeco) + 7) % 7));
      comeco.setHours(hora, minuto + (ocupado[bloco.diaSemana] ?? 0), 0, 0);
      ocupado[bloco.diaSemana] = (ocupado[bloco.diaSemana] ?? 0) + bloco.minutos;
      const fim = new Date(comeco.getTime() + bloco.minutos * 60000);
      eventos.push([
        `UID:rotina-${bloco.id}@controle-de-estudos`,
        `SUMMARY:${escaparICS(`${traduzir("eventoEstudo")}: ${bloco.materia}`)}`,
        `DTSTART:${horarioICS(comeco)}`,
        `DTEND:${horarioICS(fim)}`,
        `RRULE:FREQ=WEEKLY;COUNT=${SEMANAS_DA_ROTINA}`,
      ]);
    }
  }

  const linhas = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Controle de Estudos//PT-BR", "CALSCALE:GREGORIAN",
    ...eventos.flatMap((evento) => ["BEGIN:VEVENT", `DTSTAMP:${carimbo}`, ...evento, "END:VEVENT"]),
    "END:VCALENDAR",
  ];
  return { total: eventos.length, texto: linhas.map(dobrarLinha).join("\r\n") + "\r\n" };
}

function exportarCalendario() {
  const comRotina = pegarElemento("exportar-rotina").checked;
  const { total, texto } = montarCalendario(comRotina, pegarElemento("inicio-estudos").value || "19:00");
  if (!total) return alert(traduzir("nadaParaExportar"));
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([texto], { type: "text/calendar" }));
  link.download = "estudos-calendario.ics";
  link.click();
  URL.revokeObjectURL(link.href);
}

/* ---------- Caixinha de novidades ---------- */

// Ao publicar uma novidade: atualize os itens no index.html e nos textos, e troque este código
const NOVIDADES = "2026-12-c";

// Quem já usava o app vê a caixinha uma vez. Quem está chegando agora conhece tudo pelo tutorial
function mostrarNovidades(primeiraVisita) {
  if (primeiraVisita) {
    estado.novidades = NOVIDADES;
    salvarDados(); // antes do tutorial, que relê os dados salvos ao fechar
  } else {
    // espera um instante para a entrada deslizando ser percebida
    if (estado.novidades !== NOVIDADES) setTimeout(() => pegarElemento("novidades").classList.remove("fora"), 600);
  }
}

pegarElemento("novidades").onclick = () => {
  pegarElemento("novidades").classList.add("fora");
  estado.novidades = NOVIDADES;
  salvarDados();
};

/* ---------- Início do app ---------- */

setInterval(tique, 1000);
ligarPuxador();
mostrarAba();

// Se a página ficar aberta de um dia para o outro, atualiza "hoje" ao voltar para ela
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  verificarPomodoro();
  atualizarTela();
});
verificarPomodoro();
atualizarTela();
// Primeira visita: ainda não viu o tutorial e não cadastrou nada
const primeiraVisita = !estado.tutorialVisto && !estado.materias.length && !estado.sessoes.length;
mostrarNovidades(primeiraVisita);
if (primeiraVisita) abrirTutorial();
