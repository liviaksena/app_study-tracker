// Nome usado para guardar os dados no navegador (localStorage)
const CHAVE_ARMAZENAMENTO = "controle-estudos";

// Duração das etapas do Pomodoro, em segundos
const SEGUNDOS_DE_FOCO = 25 * 60;
const SEGUNDOS_DE_PAUSA = 5 * 60;

// Fica true quando uma pausa termina, para mostrar o aviso na tela
let pausaTerminou = false;
// Quais matérias estão com os conteúdos abertos (não precisa ser salvo)
const materiasAbertas = new Set();
let materiaParaFocar = ""; // para continuar digitando depois de adicionar um conteúdo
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
    confirmarRemoverMateria: 'Remover "{materia}" e os conteúdos dela? O tempo já estudado continua contando nos totais.',
    semMateria: 'Sem matéria',
    adicioneMateria: 'Adicione uma matéria',
    adicionePrimeiro: 'Adicione uma matéria primeiro.',
    pararSalvar: 'Parar e salvar',
    iniciar: 'Iniciar',
    sessaoCurta: 'Sessões com menos de 1 minuto não são salvas.',
    materiaExiste: 'Essa matéria já existe.',
    carregarExemplo: 'Carregar dados de exemplo',
    removerExemplo: 'Remover dados de exemplo',
    exemploMateria1: 'Matemática',
    exemploMateria2: 'História',
    exemploMateria3: 'Inglês',
    exemploTarefa1: 'Lista de exercícios',
    exemploTarefa2: 'Prova de funções',
    exemploTarefa3: 'Ler o capítulo 4',
    exemploTarefa4: 'Revisar vocabulário',
    modo: 'Modo do cronômetro',
    modoLivre: 'Cronômetro livre',
    modoPomodoro: 'Pomodoro (25 min + 5 de pausa)',
    faseFoco: 'Hora de focar',
    fasePausa: 'Pausa: levante, beba água e descanse os olhos',
    fimDaPausa: 'Pausa encerrada. Inicie o próximo foco quando quiser',
    pularPausa: 'Pular pausa',
    nadaAinda: 'Nada por aqui ainda',
    semMaterias: 'Cadastre sua primeira matéria no campo acima. 📚',
    semEstudo: 'Comece um cronômetro na aba Foco e seu gráfico aparece aqui. ⏱️',
    ativarEscuro: 'Ativar modo escuro',
    ativarClaro: 'Ativar modo claro',
    versaoNova: 'Há uma versão nova do app.',
    atualizar: 'Atualizar',
    conteudos: 'Conteúdos',
    progressoConteudos: '{feitos} de {total} conteúdos',
    semConteudos: 'Nenhum conteúdo ainda',
    dicaConteudos: 'Divida a matéria em partes pequenas, como "Capítulo 1".',
    exConteudo: 'Novo conteúdo',
    conteudoExiste: 'Esse conteúdo já existe nesta matéria.',
    confirmarRemoverConteudo: 'Remover o conteúdo "{titulo}"?',
    exemploConteudo1: 'Funções',
    exemploConteudo2: 'Geometria',
    exemploConteudo3: 'Revolução Industrial',
    exemploConteudo4: 'Verbos no passado',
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
    confirmarRemoverMateria: 'Remove "{materia}" and its topics? Time already studied still counts in the totals.',
    semMateria: 'No subject',
    adicioneMateria: 'Add a subject',
    adicionePrimeiro: 'Add a subject first.',
    pararSalvar: 'Stop and save',
    iniciar: 'Start',
    sessaoCurta: 'Sessions under 1 minute are not saved.',
    materiaExiste: 'That subject already exists.',
    carregarExemplo: 'Load example data',
    removerExemplo: 'Remove example data',
    exemploMateria1: 'Math',
    exemploMateria2: 'History',
    exemploMateria3: 'English',
    exemploTarefa1: 'Exercise list',
    exemploTarefa2: 'Functions exam',
    exemploTarefa3: 'Read chapter 4',
    exemploTarefa4: 'Review vocabulary',
    modo: 'Timer mode',
    modoLivre: 'Free timer',
    modoPomodoro: 'Pomodoro (25 min + 5 min break)',
    faseFoco: 'Time to focus',
    fasePausa: 'Break: stand up, drink water and rest your eyes',
    fimDaPausa: 'Break is over. Start the next focus when you are ready',
    pularPausa: 'Skip break',
    nadaAinda: 'Nothing here yet',
    semMaterias: 'Add your first subject in the field above. 📚',
    semEstudo: 'Start a timer in the Focus tab and your chart shows up here. ⏱️',
    ativarEscuro: 'Switch to dark mode',
    ativarClaro: 'Switch to light mode',
    versaoNova: 'A new version of the app is available.',
    atualizar: 'Update',
    conteudos: 'Topics',
    progressoConteudos: '{feitos} of {total} topics',
    semConteudos: 'No topics yet',
    dicaConteudos: 'Split the subject into small parts, like "Chapter 1".',
    exConteudo: 'New topic',
    conteudoExiste: 'This topic already exists in this subject.',
    confirmarRemoverConteudo: 'Remove the topic "{titulo}"?',
    exemploConteudo1: 'Functions',
    exemploConteudo2: 'Geometry',
    exemploConteudo3: 'Industrial Revolution',
    exemploConteudo4: 'Past tense verbs',
  },
};

// "estado" guarda todos os dados do app:
//   materias: lista de nomes, ex.: ["Matemática", "Inglês"]
//   sessoes:  lista de { id, materia, data: "AAAA-MM-DD", segundos }
//   conteudos: lista de { id, materia, titulo, estudado }
//   idioma:   "pt-BR" ou "en"
//   meta:     horas de estudo desejadas por semana
//   tarefas:  lista de { id, tipo: "tarefa" ou "prova", titulo, materia, prazo: "AAAA-MM-DD" ou "", concluida }
//   tema:     "claro", "escuro" ou "" (segue o aparelho)
//   modoTimer: "livre" ou "pomodoro"
//   timer:    null (parado) ou { materia, inicio (em milissegundos), fase }
//             fase: "livre", "foco" ou "pausa"
let estado = carregarDados();

/* ---------- Salvar e carregar ---------- */

function criarDadosIniciais() {
  return { materias: [], sessoes: [], conteudos: [], tarefas: [], meta: 10, timer: null, idioma: "pt-BR", modoTimer: "livre", tema: "" };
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
  localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(estado));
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

  // O ícone mostra para qual modo o botão vai mudar
  const botao = pegarElemento("btn-tema");
  const descricao = traduzir(escuro ? "ativarClaro" : "ativarEscuro");
  botao.textContent = escuro ? "☀️" : "🌙";
  botao.title = descricao;
  botao.setAttribute("aria-label", descricao);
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
  atualizarResumoEMeta();
  atualizarGrafico();
  atualizarProgressoDasMaterias();
  atualizarTarefas();
  atualizarPrazos();
  atualizarListaDeMaterias();
  atualizarSelecoesDeMateria();
  atualizarControlesDoTimer();
  atualizarBotaoDeExemplo();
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

// Dias seguidos com estudo. Se hoje ainda não houve estudo, conta a partir de ontem
function contarSequencia() {
  const diasEstudados = new Set(estado.sessoes.map((sessao) => sessao.data));
  let atraso = diasEstudados.has(formatarDataLocal()) ? 0 : 1;
  let sequencia = 0;
  while (diasEstudados.has(formatarDataLocal(diasAtras(atraso)))) {
    sequencia++;
    atraso++;
  }
  return sequencia;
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
  if (tarefa.tipo === "prova") partes.unshift(`📝 ${traduzir("prova")}`);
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

  const itens = estado.materias.map((nomeDaMateria) => {
    const sessoesDaMateria = estado.sessoes.filter((sessao) => sessao.materia === nomeDaMateria);
    const texto = `${nomeDaMateria}: ${formatarTempo(somarSegundos(sessoesDaMateria))}`;
    const conteudos = estado.conteudos.filter((conteudo) => conteudo.materia === nomeDaMateria);

    const cabecalho = document.createElement("div");
    cabecalho.className = "cabecalho-materia";
    cabecalho.append(criarElemento("span", texto), criarBotaoRemover(() => removerMateria(nomeDaMateria)));

    const item = document.createElement("li");
    item.className = "materia";
    item.append(cabecalho);

    if (conteudos.length) {
      const feitos = conteudos.filter((conteudo) => conteudo.estudado).length;
      const barra = document.createElement("progress");
      barra.max = conteudos.length;
      barra.value = feitos;
      barra.setAttribute("aria-label", nomeDaMateria);
      const resumo = traduzir("progressoConteudos", { feitos, total: conteudos.length });
      item.append(barra, criarElemento("small", resumo));
    }

    // <details> abre e fecha sozinho; só guardamos quais estão abertos
    const detalhes = document.createElement("details");
    detalhes.open = materiasAbertas.has(nomeDaMateria);
    detalhes.ontoggle = () => {
      if (detalhes.open) materiasAbertas.add(nomeDaMateria);
      else materiasAbertas.delete(nomeDaMateria);
    };

    const lista = document.createElement("ul");
    const linhas = conteudos.map(criarLinhaDeConteudo);
    lista.append(...(linhas.length ? linhas : [criarAvisoDeVazio(traduzir("dicaConteudos"), "semConteudos")]));

    const { formulario, campo } = criarFormularioDeConteudo(nomeDaMateria);
    if (materiaParaFocar === nomeDaMateria) campoParaFocar = campo;

    detalhes.append(criarElemento("summary", traduzir("conteudos")), lista, formulario);
    item.append(detalhes);
    return item;
  });

  preencherLista("lista-materias", itens, traduzir("semMaterias"));
  campoParaFocar?.focus(); // só funciona depois que o campo está na tela
  materiaParaFocar = "";
}

/* ---------- Conteúdos de cada matéria ---------- */

function criarLinhaDeConteudo(conteudo) {
  const caixa = document.createElement("input");
  caixa.type = "checkbox";
  caixa.checked = conteudo.estudado;
  caixa.onchange = () => {
    conteudo.estudado = caixa.checked;
    salvarDados();
  };

  const rotulo = document.createElement("label");
  rotulo.append(caixa, criarElemento("span", conteudo.titulo));

  const linha = document.createElement("li");
  linha.className = conteudo.estudado ? "concluida" : "";
  linha.append(rotulo, criarBotaoRemover(() => removerConteudo(conteudo)));
  return linha;
}

function criarFormularioDeConteudo(materia) {
  const campo = document.createElement("input");
  campo.placeholder = traduzir("exConteudo");
  campo.setAttribute("aria-label", traduzir("exConteudo"));
  campo.maxLength = 80;
  campo.required = true;

  const formulario = document.createElement("form");
  formulario.append(campo, criarElemento("button", traduzir("adicionar")));
  formulario.onsubmit = (evento) => {
    evento.preventDefault();
    adicionarConteudo(materia, campo.value.trim());
  };
  return { formulario, campo };
}

function adicionarConteudo(materia, titulo) {
  if (!titulo) return;
  const jaExiste = estado.conteudos.some(
    (conteudo) => conteudo.materia === materia && conteudo.titulo.toLowerCase() === titulo.toLowerCase()
  );
  if (jaExiste) return alert(traduzir("conteudoExiste"));

  estado.conteudos.push({ id: Date.now(), materia, titulo, estudado: false });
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
  estado.conteudos = estado.conteudos.filter((conteudo) => conteudo.materia !== nomeDaMateria);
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

/* ---------- Dados de exemplo ---------- */

// Tudo o que é criado aqui é marcado como exemplo, para poder ser removido
// depois sem tocar no que você cadastrou
function temExemplo() {
  return [...estado.sessoes, ...estado.tarefas, ...estado.conteudos].some((item) => item.exemplo);
}

function atualizarBotaoDeExemplo() {
  pegarElemento("btn-exemplo").textContent = traduzir(temExemplo() ? "removerExemplo" : "carregarExemplo");
}

function carregarExemplo() {
  const materias = [1, 2, 3].map((numero) => traduzir(`exemploMateria${numero}`));
  const novas = materias.filter((materia) => !estado.materias.includes(materia));
  estado.materias.push(...novas);
  estado.materiasDeExemplo = novas;
  carregarConteudosDeExemplo(materias);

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
      exemplo: true,
    });
  });
}

function removerExemplo() {
  estado.sessoes = estado.sessoes.filter((sessao) => !sessao.exemplo);
  estado.tarefas = estado.tarefas.filter((tarefa) => !tarefa.exemplo);
  estado.conteudos = estado.conteudos.filter((conteudo) => !conteudo.exemplo);

  // Uma matéria de exemplo fica se você já a usou em algo seu
  const emUso = new Set([...estado.sessoes, ...estado.tarefas, ...estado.conteudos].map((item) => item.materia));
  if (estado.timer) emUso.add(estado.timer.materia);
  estado.materias = estado.materias.filter(
    (materia) => !estado.materiasDeExemplo?.includes(materia) || emUso.has(materia)
  );
  delete estado.materiasDeExemplo;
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

pegarElemento("btn-exemplo").onclick = () => {
  if (temExemplo()) removerExemplo();
  else carregarExemplo();
  salvarDados();
};

pegarElemento("btn-tema").onclick = () => {
  estado.tema = temaAtual() === "escuro" ? "claro" : "escuro";
  salvarDados();
};

window.addEventListener("hashchange", mostrarAba);

// Mantém abas abertas sincronizadas para uma não sobrescrever a outra
window.addEventListener("storage", () => {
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

/* ---------- Início do app ---------- */

setInterval(tique, 1000);
mostrarAba();

// Se a página ficar aberta de um dia para o outro, atualiza "hoje" ao voltar para ela
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  verificarPomodoro();
  atualizarTela();
});
verificarPomodoro();
atualizarTela();
