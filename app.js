// Nome usado para guardar os dados no navegador (localStorage)
const CHAVE_ARMAZENAMENTO = "controle-estudos";

// Atalho para buscar um elemento do HTML pelo id
const pegarElemento = (id) => document.getElementById(id);

// "estado" guarda todos os dados do app:
//   materias: lista de nomes, ex.: ["Matemática", "Inglês"]
//   sessoes:  lista de { id, materia, data: "AAAA-MM-DD", segundos }
//   meta:     horas de estudo desejadas por semana
//   tarefas:  lista de { id, tipo: "tarefa" ou "prova", titulo, materia, prazo: "AAAA-MM-DD" ou "", concluida }
//   timer:    null (parado) ou { materia, inicio (em milissegundos) }
let estado = carregarDados();

/* ---------- Salvar e carregar ---------- */

function criarDadosIniciais() {
  return { materias: [], sessoes: [], tarefas: [], meta: 10, timer: null };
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
  const botao = criarElemento("button", "Remover");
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
  atualizarResumoEMeta();
  atualizarGrafico();
  atualizarProgressoDasMaterias();
  atualizarTarefas();
  atualizarPrazos();
  atualizarListaDeMaterias();
  atualizarSelecoesDeMateria();
  atualizarControlesDoTimer();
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
  pegarElemento("meta-texto").textContent = `${porcentagem}% da meta de ${estado.meta}h`;

  const dias = contarSequencia();
  pegarElemento("sequencia").textContent = dias === 1 ? "1 dia" : `${dias} dias`;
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
      nome: data.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""),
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
  pegarElemento("grafico").replaceChildren(...colunas);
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
  preencherLista("progresso-materias", itens, "Adicione uma matéria para acompanhar.");
}

// Coloca os itens na lista ou, se não houver nenhum, um aviso
function preencherLista(id, itens, avisoDeListaVazia) {
  const conteudo = itens.length ? itens : [criarElemento("li", avisoDeListaVazia)];
  pegarElemento(id).replaceChildren(...conteudo);
}

/* ---------- Tarefas e prazos ---------- */

// De "AAAA-MM-DD" para "DD/MM/AAAA"
function formatarDataBrasileira(data) {
  return data.split("-").reverse().join("/");
}

function descreverTarefa(tarefa) {
  const partes = [tarefa.titulo];
  // Itens antigos não têm "tipo" e são tratados como tarefa
  if (tarefa.tipo === "prova") partes.unshift("📝 Prova");
  if (tarefa.materia) partes.push(tarefa.materia);
  if (tarefa.prazo) {
    const atrasada = !tarefa.concluida && tarefa.prazo < formatarDataLocal();
    partes.push(`${formatarDataBrasileira(tarefa.prazo)}${atrasada ? " (atrasada)" : ""}`);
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
  preencherLista("lista-tarefas", itens, "Nenhuma tarefa ou prova cadastrada.");
}

function removerTarefa(idDaTarefa) {
  if (!confirm("Remover este item?")) return;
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
  preencherLista("prazos", itens, "Nenhum prazo pendente.");
}

function atualizarListaDeMaterias() {
  const itens = estado.materias.map((nomeDaMateria) => {
    const sessoesDaMateria = estado.sessoes.filter((sessao) => sessao.materia === nomeDaMateria);
    const texto = `${nomeDaMateria}: ${formatarTempo(somarSegundos(sessoesDaMateria))}`;

    const item = document.createElement("li");
    item.append(criarElemento("span", texto), criarBotaoRemover(() => removerMateria(nomeDaMateria)));
    return item;
  });
  pegarElemento("lista-materias").replaceChildren(...itens);
}

function removerMateria(nomeDaMateria) {
  if (estado.timer?.materia === nomeDaMateria) {
    return alert("Pare o cronômetro antes de remover esta matéria.");
  }
  if (!confirm(`Remover "${nomeDaMateria}"? O tempo já estudado continua contando nos totais.`)) return;
  estado.materias = estado.materias.filter((materia) => materia !== nomeDaMateria);
  salvarDados();
}

// Preenche as caixas de seleção de matéria
function atualizarSelecoesDeMateria() {
  const caixaDaTarefa = pegarElemento("materia-tarefa");
  const materiaDaTarefa = caixaDaTarefa.value;
  caixaDaTarefa.replaceChildren(
    new Option("Sem matéria", ""),
    ...estado.materias.map((materia) => new Option(materia, materia))
  );
  if (estado.materias.includes(materiaDaTarefa)) caixaDaTarefa.value = materiaDaTarefa;

  const caixa = pegarElemento("materia-timer");
  const escolhaAnterior = caixa.value;
  caixa.replaceChildren(...estado.materias.map((materia) => new Option(materia, materia)));
  if (estado.materias.includes(escolhaAnterior)) caixa.value = escolhaAnterior;
  if (!estado.materias.length) caixa.add(new Option("Adicione uma matéria", ""));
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
  pegarElemento("btn-timer").textContent = estado.timer ? "Parar e salvar" : "Iniciar";
  caixaDeMateria.disabled = Boolean(estado.timer);
  if (estado.timer) caixaDeMateria.value = estado.timer.materia;
  // Marca a aba "Foco" enquanto o cronômetro está rodando
  document.querySelector('[data-aba="foco"]').classList.toggle("rodando", Boolean(estado.timer));
  atualizarRelogio();
}

function segundosDesde(inicio) {
  return Math.floor((Date.now() - inicio) / 1000);
}

// Calcula a partir do horário de início, então continua certo mesmo se a página for recarregada
function atualizarRelogio() {
  const totalSegundos = estado.timer ? segundosDesde(estado.timer.inicio) : 0;
  const horas = Math.floor(totalSegundos / 3600);
  const minutos = Math.floor(totalSegundos / 60) % 60;
  const segundos = totalSegundos % 60;

  pegarElemento("relogio").textContent = [horas, minutos, segundos]
    .map((numero) => String(numero).padStart(2, "0"))
    .join(":");
}

function iniciarTimer() {
  const materia = pegarElemento("materia-timer").value;
  if (!materia) return alert("Adicione uma matéria primeiro.");
  estado.timer = { materia, inicio: Date.now() };
  salvarDados();
}

function pararTimer() {
  const { materia, inicio } = estado.timer;
  const segundos = segundosDesde(inicio);
  if (segundos >= 60) {
    adicionarSessao(materia, formatarDataLocal(new Date(inicio)), segundos);
  } else {
    alert("Sessões com menos de 1 minuto não são salvas.");
  }
  estado.timer = null;
  salvarDados();
}

/* ---------- Eventos (o que acontece quando o usuário faz algo) ---------- */

pegarElemento("btn-timer").onclick = () => {
  if (estado.timer) pararTimer();
  else iniciarTimer();
};

pegarElemento("form-materia").onsubmit = (evento) => {
  evento.preventDefault(); // impede a página de recarregar
  const nome = pegarElemento("nova-materia").value.trim();
  if (!nome) return;

  const jaExiste = estado.materias.some((materia) => materia.toLowerCase() === nome.toLowerCase());
  if (jaExiste) return alert("Essa matéria já existe.");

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

window.addEventListener("hashchange", mostrarAba);

// Mantém abas abertas sincronizadas para uma não sobrescrever a outra
window.addEventListener("storage", () => {
  estado = carregarDados();
  atualizarTela();
});

/* ---------- Início do app ---------- */

setInterval(atualizarRelogio, 1000);
mostrarAba();

// Se a página ficar aberta de um dia para o outro, atualiza "hoje" ao voltar para ela
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) atualizarTela();
});
atualizarTela();
