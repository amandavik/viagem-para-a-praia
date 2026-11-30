// ===== Dados das viagens (fictícios) =====
const DESTINOS = [
  { id: "santos", nome: "Santos", preco: 129, dias: 1, tipo: "Bate e volta",
    texto: "Jardim na orla, passeio de bicicleta e fim de tarde perto do mar.",
    datas: ["2027-01-09", "2027-01-30"] },
  { id: "guaruja", nome: "Guarujá", preco: 149, dias: 1, tipo: "Bate e volta",
    texto: "Um dia inteiro de areia, mar e guarda-sol com a turma.",
    datas: ["2027-01-16", "2027-01-23"] },
  { id: "ubatuba", nome: "Ubatuba", preco: 429, dias: 2, tipo: "Fim de semana",
    texto: "Praias cercadas pela Mata Atlântica, com uma noite em pousada.",
    datas: ["2027-02-20", "2027-02-27"] },
];
const EXTRAS = [
  { id: "almoco", nome: "Almoço no quiosque (1 refeição)", preco: 45 },
  { id: "kit", nome: "Cadeira e guarda-sol compartilhado", preco: 25 },
  { id: "barco", nome: "Passeio de barco", preco: 60 },
];
const MOCHILA = ["Protetor solar", "Toalha", "Garrafa de água", "Chinelo", "Boné", "Roupa seca", "Documento com foto", "Saco para roupa molhada"];

// ===== Utilitários =====
const $ = (seletor) => document.querySelector(seletor);
const memoria = {};
function ler(chave, padrao) {
  try { return JSON.parse(localStorage.getItem(chave)) ?? padrao; }
  catch { return memoria[chave] ?? padrao; }
}
function salvar(chave, valor) {
  memoria[chave] = valor;
  try { localStorage.setItem(chave, JSON.stringify(valor)); return true; }
  catch { return false; }
}
const reais = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dataBR = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("pt-BR");
function periodo(iso, dias) {
  if (dias === 1) return dataBR(iso);
  const fim = new Date(iso + "T12:00:00");
  fim.setDate(fim.getDate() + dias - 1);
  return `${dataBR(iso)} a ${fim.toLocaleDateString("pt-BR")}`;
}
// Cria elementos usando textContent, evitando XSS com textos digitados
function el(tag, texto, classe) {
  const e = document.createElement(tag);
  if (texto) e.textContent = texto;
  if (classe) e.className = classe;
  return e;
}
async function gerarHash(texto) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// ===== Sessão =====
const pagina = document.body.dataset.pagina;
const usuarios = ler("praia_usuarios", []);
const usuario = usuarios.find((u) => u.email === ler("praia_sessao", null));

if (pagina !== "login") {
  if (!usuario) location.replace("index.html");
  $("#sair").addEventListener("click", () => {
    salvar("praia_sessao", null);
    location.href = "index.html";
  });
}

// ===== Tela de cadastro e login =====
function iniciarLogin() {
  const abas = document.querySelectorAll("[data-aba]");
  abas.forEach((aba) => aba.addEventListener("click", () => {
    abas.forEach((a) => a.setAttribute("aria-pressed", a === aba));
    $("#form-entrar").hidden = aba.dataset.aba !== "entrar";
    $("#form-cadastro").hidden = aba.dataset.aba !== "cadastro";
  }));

  function entrar(email, form) {
    if (!salvar("praia_sessao", email)) {
      form.querySelector(".aviso").textContent = "O navegador bloqueou o armazenamento. Libere os dados do site para entrar.";
      return;
    }
    location.href = "inicio.html";
  }

  $("#form-cadastro").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const f = ev.target, aviso = f.querySelector(".aviso");
    const nome = f.elements.nome.value.trim();
    const email = f.elements.email.value.trim().toLowerCase();
    if (nome.length < 3) return (aviso.textContent = "Digite seu nome completo.");
    if (f.elements.senha.value !== f.elements.confirma.value) return (aviso.textContent = "As senhas estão diferentes. Digite novamente.");
    if (usuarios.some((u) => u.email === email)) return (aviso.textContent = "Esse e-mail já tem conta. Use a opção Entrar.");
    usuarios.push({ nome, email, hash: await gerarHash(email + f.elements.senha.value) });
    salvar("praia_usuarios", usuarios);
    entrar(email, f);
  });

  $("#form-entrar").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const f = ev.target;
    const email = f.elements.email.value.trim().toLowerCase();
    const hash = await gerarHash(email + f.elements.senha.value);
    if (!usuarios.some((u) => u.email === email && u.hash === hash)) {
      f.querySelector(".aviso").textContent = "E-mail ou senha não conferem. Se for seu primeiro acesso, crie uma conta.";
      return;
    }
    entrar(email, f);
  });
}

// ===== Tela de boas-vindas =====
function iniciarInicio() {
  $("#nome-usuario").textContent = usuario.nome.split(" ")[0];

  const hoje = new Date();
  const proxima = DESTINOS.flatMap((d) => d.datas).sort().find((iso) => new Date(iso + "T05:00:00") > hoje);
  if (proxima) {
    const dias = Math.ceil((new Date(proxima + "T05:00:00") - hoje) / 86400000);
    $("#contagem").textContent = `Primeira saída disponível em ${dias} ${dias === 1 ? "dia" : "dias"}: ${dataBR(proxima)}.`;
  }

  DESTINOS.forEach((d) => {
    const card = el("article", "", `destino destino-${d.id}`);
    const preco = el("p", reais(d.preco), "etiqueta");
    const datas = el("ul", "", "datas");
    d.datas.forEach((iso) => datas.append(el("li", periodo(iso, d.dias))));
    const link = el("a", `Inscrever-me em ${d.nome}`, "botao");
    link.href = `inscricao.html?destino=${d.id}`;
    card.append(el("h3", d.nome), el("p", d.tipo, "tipo"), el("p", d.texto), datas, preco, link);
    $("#destinos").append(card);
  });

  // Checklist da mochila
  const chaveMochila = "praia_mochila_" + usuario.email;
  const marcados = new Set(ler(chaveMochila, []));
  const contar = () => ($("#mochila-status").textContent =
    marcados.size === MOCHILA.length ? "Mochila pronta. Bora!" : `${marcados.size} de ${MOCHILA.length} itens separados`);
  MOCHILA.forEach((item) => {
    const botao = el("button", item);
    botao.type = "button";
    botao.setAttribute("aria-pressed", marcados.has(item));
    botao.addEventListener("click", () => {
      marcados.has(item) ? marcados.delete(item) : marcados.add(item);
      botao.setAttribute("aria-pressed", marcados.has(item));
      salvar(chaveMochila, [...marcados]);
      contar();
    });
    const li = el("li");
    li.append(botao);
    $("#mochila").append(li);
  });
  contar();

  mostrarInscricoes();
}

function mostrarInscricoes() {
  const chave = "praia_inscricoes_" + usuario.email;
  const lista = ler(chave, []);
  const area = $("#inscricoes");
  area.replaceChildren();
  if (!lista.length) {
    area.append(el("p", "Você ainda não tem inscrições. Escolha uma praia acima para começar."));
    return;
  }
  lista.forEach((i) => {
    const item = el("article", "", "reserva");
    const info = el("div");
    info.append(el("h3", i.destino), el("p", `${i.data}, ${i.lugares}`), el("p", `${reais(i.total)} no ${i.pagamento}`));
    const cancelar = el("button", "Cancelar inscrição", "link");
    cancelar.type = "button";
    cancelar.addEventListener("click", () => {
      if (!confirm(`Cancelar a inscrição para ${i.destino}?`)) return;
      salvar(chave, ler(chave, []).filter((x) => x.id !== i.id));
      mostrarInscricoes();
    });
    item.append(info, cancelar);
    area.append(item);
  });
}

// ===== Tela de inscrição =====
function iniciarInscricao() {
  const form = $("#form-viagem");
  const campos = form.elements;
  campos.nome.value = usuario.nome;

  campos.destino.append(new Option("Escolha a praia", ""));
  DESTINOS.forEach((d) => campos.destino.append(new Option(`${d.nome}: ${reais(d.preco)}`, d.id)));

  function opcao(tipo, nome, valor, texto) {
    const label = el("label", "", "opcao");
    const input = el("input");
    Object.assign(input, { type: tipo, name: nome, value: valor });
    if (tipo === "radio") input.required = true;
    label.append(input, el("span", texto));
    return label;
  }
  EXTRAS.forEach((x) => $("#extras").append(opcao("checkbox", "extra", x.id, `${x.nome}: ${reais(x.preco)}`)));

  const destinoAtual = () => DESTINOS.find((d) => d.id === campos.destino.value);
  function mostrarDatas() {
    const d = destinoAtual();
    $("#datas").replaceChildren(...(d ? d.datas.map((iso) => opcao("radio", "data", iso, periodo(iso, d.dias)))
      : [el("p", "Escolha a praia para ver as datas.")]));
  }

  // Calcula em centavos para evitar erros de arredondamento
  function calcular() {
    const d = destinoAtual();
    const limitar = (campo) => Math.min(Math.max(Math.trunc(+campo.value) || 0, 0), +campo.max);
    const adultos = limitar(campos.adultos), criancas = limitar(campos.criancas);
    const itens = [];
    if (d && adultos) itens.push([`${adultos} × adulto`, adultos * d.preco * 100]);
    if (d && criancas) itens.push([`${criancas} × criança`, criancas * d.preco * 70]);
    const pessoas = adultos + criancas;
    EXTRAS.forEach((x) => {
      if (d && form.querySelector(`input[name="extra"][value="${x.id}"]`).checked)
        itens.push([x.nome, x.preco * pessoas * 100]);
    });
    let total = itens.reduce((soma, [, v]) => soma + v, 0);
    const pix = campos.pagamento.value === "pix";
    if (pix && total) {
      const desconto = Math.round(total * 0.05);
      itens.push(["Desconto no Pix", -desconto]);
      total -= desconto;
    }
    return { d, pessoas, itens, total: total / 100, pix };
  }

  function atualizar() {
    const r = calcular();
    const data = form.querySelector('input[name="data"]:checked');
    $("#p-destino").textContent = r.d ? r.d.nome : "escolha a praia";
    $("#p-nome").textContent = campos.nome.value.trim() || "a preencher";
    $("#p-data").textContent = data ? periodo(data.value, r.d.dias) : "a escolher";
    $("#p-lugares").textContent = `${r.pessoas} ${r.pessoas === 1 ? "pessoa" : "pessoas"}`;
    $("#p-itens").replaceChildren(...r.itens.map(([nome, valor]) => {
      const li = el("li");
      li.append(el("span", nome), el("span", reais(valor / 100)));
      return li;
    }));
    $("#p-total").textContent = reais(r.total);
    $("#p-parcela").textContent = !r.total ? "" : r.pix ? "à vista no Pix" : `3x de cerca de ${reais(r.total / 3)}`;
  }

  // Máscara do celular
  campos.celular.addEventListener("input", () => {
    const n = campos.celular.value.replace(/\D/g, "").slice(0, 11);
    campos.celular.value = n.length > 7 ? `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`
      : n.length > 2 ? `(${n.slice(0, 2)}) ${n.slice(2)}` : n;
    campos.celular.setCustomValidity(n.length === 11 ? "" : "Digite o DDD e os 9 números do celular.");
  });

  campos.destino.addEventListener("change", () => { mostrarDatas(); atualizar(); });
  form.addEventListener("input", atualizar);
  form.addEventListener("change", atualizar);

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    if (campos.nome.value.trim().length < 3) { campos.nome.value = ""; form.reportValidity(); return; }
    const r = calcular();
    const chave = "praia_inscricoes_" + usuario.email;
    const gravou = salvar(chave, [...ler(chave, []), {
      id: Date.now(), destino: r.d.nome, data: $("#p-data").textContent,
      lugares: $("#p-lugares").textContent, total: r.total, pagamento: r.pix ? "Pix" : "cartão",
    }]);
    if (!gravou) return alert("Não foi possível salvar. Libere o armazenamento do navegador.");
    // Trava o formulário para evitar inscrição duplicada
    form.querySelectorAll("fieldset, button").forEach((e) => (e.disabled = true));
    $("#carimbo").hidden = false;
    $("#pos").hidden = false;
    $(".passagem").scrollIntoView({ block: "nearest" });
  });

  const escolhido = new URLSearchParams(location.search).get("destino");
  if (DESTINOS.some((d) => d.id === escolhido)) campos.destino.value = escolhido;
  mostrarDatas();
  atualizar();
}

if (pagina === "login") iniciarLogin();
else if (usuario) ({ inicio: iniciarInicio, inscricao: iniciarInscricao })[pagina]();
