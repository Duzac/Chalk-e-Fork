const $ = (id) => document.getElementById(id),
  iso = (d) =>
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0");
const data = (s) => new Date(s + "T12:00"),
  curta = (s) =>
    data(s).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
let sel = iso(new Date()),
  itens = [],
  editando = null,
  gravar,
  apagar,
  comidas = [],
  edD = null,
  gravarD,
  apagarD,
  gravarP,
  perfil = {},
  aberto = false,
  novaSenha = false;
function el(tag, txt) {
  const e = document.createElement(tag);
  e.textContent = txt;
  return e;
}
const tipos = { a: "Aquecimento", v: "Válida" };
const series = (i) =>
  i.sets ||
  Array.from({ length: +i.series || 1 }, () => ({
    t: "v",
    carga: i.carga,
    reps: i.reps,
  }));
const texto = (x) => `${tipos[x.t]}: ${x.carga} kg × ${x.reps}`;
function juntar(lista) {
  const m = new Map();
  [...lista]
    .sort((a, b) => a.id.localeCompare(b.id))
    .forEach((i) => {
      const k = i.nome.toLowerCase(),
        g = m.get(k) || { nome: i.nome, ids: [], sets: [] };
      g.ids.push(i.id);
      g.sets.push(...series(i));
      m.set(k, g);
    });
  return [...m.values()];
}
function linha(x = { t: "v", carga: "", reps: "" }) {
  const r = document.createElement("div");
  r.className = "serie";
  r.innerHTML =
    '<label>Tipo<select><option value="a">Aquecimento</option><option value="v">Válida</option></select></label><label>Carga (kg)<input inputmode="decimal" required></label><label>Reps<input type="number" min="1" inputmode="numeric" required></label><button type="button" aria-label="Remover série">×</button>';
  const [c, n] = r.querySelectorAll("input");
  r.querySelector("select").value = x.t;
  c.value = x.carga;
  n.value = x.reps;
  r.querySelector("button").onclick = () => {
    if ($("series").children.length > 1) r.remove();
  };
  $("series").append(r);
}
function ultima() {
  const n = $("nome").value.trim().toLowerCase();
  const u = itens
    .filter(
      (i) =>
        i.nome.toLowerCase() === n &&
        i.dia <= sel &&
        !(editando && editando.includes(i.id)),
    )
    .sort((a, b) => b.dia.localeCompare(a.dia))[0];
  $("ultima").textContent = u
    ? `Última vez (${curta(u.dia)}): ${juntar(
        itens.filter((i) => i.dia === u.dia && i.nome.toLowerCase() === n),
      )[0]
        .sets.map(texto)
        .join(" · ")}`
    : "";
}
function limpar() {
  editando = null;
  $("f").reset();
  $("series").replaceChildren();
  linha();
  $("formt").textContent = "Anotar exercício";
  ultima();
}
function tela() {
  const ini = data(sel);
  ini.setDate(ini.getDate() - ((ini.getDay() + 6) % 7));
  $("dias").replaceChildren(
    ...["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((n, k) => {
      const d = new Date(ini);
      d.setDate(d.getDate() + k);
      const s = iso(d),
        b = el("button", n);
      b.append(el("b", d.getDate()));
      b.setAttribute("aria-pressed", s === sel);
      if (
        (location.hash === "#dieta" ? comidas : itens).some((i) => i.dia === s)
      )
        b.className = "feito";
      b.onclick = () => {
        sel = s;
        limpar();
        limparD();
        tela();
        refeicoes();
      };
      return b;
    }),
  );
  $("titulo").textContent = data(sel)
    .toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })
    .replace(/^./, (c) => c.toUpperCase());
  const dia = juntar(itens.filter((i) => i.dia === sel));
  $("lista").replaceChildren(
    ...dia.map((g) => {
      const li = el("li", ""),
        t = el("div", ""),
        ed = el("button", "Editar"),
        x = el("button", "Apagar");
      t.append(el("b", g.nome), ...g.sets.map((s) => el("small", texto(s))));
      ed.onclick = () => {
        limpar();
        editando = g.ids;
        $("nome").value = g.nome;
        $("series").replaceChildren();
        g.sets.forEach((s) => linha(s));
        $("formt").textContent = "Editar exercício";
        ultima();
        $("formt").scrollIntoView();
      };
      x.onclick = async () => {
        if (x.textContent === "Apagar") {
          x.textContent = "Confirmar";
          return;
        }
        try {
          for (const id of g.ids) await apagar(id);
          if (editando && editando[0] === g.ids[0]) limpar();
        } catch (e) {
          $("aviso").textContent = "Não foi possível apagar. Tente de novo.";
        }
      };
      li.append(t, ed, x);
      return li;
    }),
  );
  if (!dia.length) $("lista").append(el("p", "Nada anotado neste dia."));
  $("nomes").replaceChildren(
    ...[...new Set(itens.map((i) => i.nome))].map((n) => {
      const o = el("option", "");
      o.value = n;
      return o;
    }),
  );
  salvos();
  ultima();
}
function salvos() {
  const m = new Map();
  [...itens]
    .sort((a, b) => b.dia.localeCompare(a.dia))
    .forEach((i) => {
      const k = i.nome.toLowerCase();
      if (!m.has(k)) m.set(k, i);
    });
  const botoes = [...m]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([k, u]) => {
      const b = el("button", u.nome);
      b.type = "button";
      b.onclick = () => {
        limpar();
        $("nome").value = u.nome;
        $("series").replaceChildren();
        juntar(
          itens.filter((i) => i.dia === u.dia && i.nome.toLowerCase() === k),
        )[0].sets.forEach((s) => linha(s));
        ultima();
      };
      return b;
    });
  $("salvos").replaceChildren(
    ...(botoes.length
      ? [el("p", "Seus exercícios (toque para repetir):"), ...botoes]
      : []),
  );
}
const TAB =
  `Arroz branco cozido,128,2.5,28.1,0.2;Arroz integral cozido,124,2.6,25.8,1;Feijão carioca cozido,76,4.8,13.6,0.5;Feijão preto cozido,77,4.5,14,0.5;Peito de frango grelhado,159,32,0,2.5;Patinho grelhado,219,35.9,0,7.3;Carne moída cozida,212,26.7,0,10.9;Tilápia grelhada,128,26,0,2.7;Ovo cozido,146,13.3,0.6,9.5;Batata-doce cozida,77,0.6,18.4,0.1;Batata inglesa cozida,52,1.2,11.9,0;Mandioca cozida,125,0.6,30.1,0.3;Macarrão cozido,158,5.8,30.9,0.9;Pão francês,300,8,58.6,3.1;Pão de forma integral,253,9.4,49.9,3.7;Aveia em flocos,394,13.9,66.6,8.5;Banana prata,98,1.3,26,0.1;Maçã,56,0.3,15.2,0;Mamão,40,0.5,10.4,0.1;Leite integral,61,3.2,4.7,3.3;Iogurte natural,51,4.1,1.9,3;Queijo mussarela,330,22.6,3,25.2;Queijo minas frescal,264,17.4,3.2,20.2;Azeite de oliva,884,0,0,100;Alface,11,1.3,1.7,0.2;Tomate,15,1.1,3.1,0.2;Brócolis cozido,25,2.1,4.4,0.5`
    .split(";")
    .map((l) => {
      const [n, ...v] = l.split(",");
      return { n, v: v.map(Number) };
    });
const chave = (t) =>
  t
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const num = (t) => Math.max(0, parseFloat(String(t).replace(",", ".")) || 0);
const conhecidos = () =>
  new Map(
    [...comidas.flatMap((c) => c.itens || []), ...TAB].map((a) => [
      chave(a.n),
      a,
    ]),
  );
const soma = (l) =>
  l.reduce((t, a) => t.map((x, k) => x + (a.v[k] * a.g) / 100), [0, 0, 0, 0]);
const frase = ([k, p, c, g]) =>
  `${Math.round(k)} kcal · Proteína ${Math.round(p)} g · Carboidrato ${Math.round(c)} g · Gordura ${Math.round(g)} g`;
let ia = null;
if (window.claude)
  claude.use("sample").then((x) => {
    ia = x;
    previa();
  });
function lerItens() {
  return [...$("itens").children].map((r) => {
    const [n, g, ...m] = r.querySelectorAll("input"),
      a = conhecidos().get(chave(n.value));
    return {
      falta: !a,
      ...(a && a.e ? { e: true } : {}),
      n: a ? a.n : n.value.trim(),
      g: num(g.value),
      v: a ? a.v : m.map((i) => num(i.value)),
    };
  });
}
function previa() {
  const m = conhecidos();
  [...$("itens").children].forEach((r) => {
    const n = r.querySelector("input"),
      novo = !ia && !!n.value.trim() && !m.has(chave(n.value)),
      d = r.querySelector(".macros");
    d.hidden = !novo;
    d.querySelectorAll("input").forEach((i) => (i.required = novo));
  });
  const l = lerItens();
  $("previa").textContent =
    ia && l.some((a) => a.n && a.falta)
      ? "As calorias dos alimentos novos serão calculadas ao salvar."
      : "Esta refeição: " + frase(soma(l));
}
function item(a) {
  const r = document.createElement("div");
  r.className = "item";
  r.innerHTML =
    '<label>Alimento<input list="alimentos" required maxlength="80"></label><label>Gramas<input inputmode="decimal" required></label><button type="button" aria-label="Remover alimento">×</button><div class="macros" hidden><p>Alimento novo: preencha os valores de 100 g.</p><label>kcal<input inputmode="decimal"></label><label>Prot. (g)<input inputmode="decimal"></label><label>Carb. (g)<input inputmode="decimal"></label><label>Gord. (g)<input inputmode="decimal"></label></div>';
  if (a) {
    const [n, g] = r.querySelectorAll("input");
    n.value = a.n;
    g.value = a.g;
  }
  r.querySelector("button").onclick = () => {
    if ($("itens").children.length > 1) {
      r.remove();
      previa();
    }
  };
  r.oninput = previa;
  $("itens").append(r);
  previa();
}
function limparD() {
  edD = null;
  $("fd").reset();
  $("itens").replaceChildren();
  item();
  $("dt").textContent = "Anotar refeição";
}
function refeicoes() {
  const ordem = [...$("ref").options].map((o) => o.value),
    d = comidas
      .filter((c) => c.dia === sel)
      .sort(
        (a, b) =>
          ordem.indexOf(a.ref) - ordem.indexOf(b.ref) ||
          a.id.localeCompare(b.id),
      );
  $("refeicoes").replaceChildren(
    ...d.map((c) => {
      const li = el("li", ""),
        t = el("div", ""),
        ed = el("button", "Editar"),
        x = el("button", "Apagar");
      t.append(
        el("b", c.ref),
        ...(c.comida ? [el("small", c.comida)] : []),
        ...(c.itens || []).map((a) =>
          el(
            "small",
            `${a.n}, ${a.g} g: ${Math.round((a.v[0] * a.g) / 100)} kcal${a.e ? " (estimado)" : ""}`,
          ),
        ),
      );
      if (c.itens) t.append(el("small", frase(soma(c.itens))));
      ed.onclick = () => {
        edD = c.id;
        $("ref").value = c.ref;
        $("itens").replaceChildren();
        (c.itens || [null]).forEach(item);
        $("dt").textContent = "Editar refeição";
        $("dt").scrollIntoView();
      };
      x.onclick = async () => {
        if (x.textContent === "Apagar") {
          x.textContent = "Confirmar";
          return;
        }
        try {
          await apagarD(c.id);
          if (edD === c.id) limparD();
        } catch (e) {
          $("aviso").textContent = "Não foi possível apagar. Tente de novo.";
        }
      };
      li.append(t, ed, x);
      return li;
    }),
  );
  $("total").textContent = d.some((c) => c.itens)
    ? "Total do dia: " + frase(soma(d.flatMap((c) => c.itens || [])))
    : "";
  $("alimentos").replaceChildren(
    ...[...conhecidos().values()].map((a) => {
      const o = el("option", "");
      o.value = a.n;
      return o;
    }),
  );
  if (!d.length)
    $("refeicoes").append(el("p", "Nenhuma refeição anotada neste dia."));
}
function rota() {
  const h = location.hash,
    v = !aberto
      ? "entrar"
      : h === "#treino" || h === "#dieta"
        ? "diario"
        : "menu";
  ["entrar", "menu", "diario"].forEach((k) => ($(k).hidden = k !== v));
  $("treino").hidden = h === "#dieta";
  $("dieta").hidden = h !== "#dieta";
  $("cab").textContent = h === "#dieta" ? "Minha dieta" : "Diário de treino";
  $("ola").textContent = "Olá, " + perfil.nome;
  const criar = !perfil.hash || novaSenha;
  $("lt").textContent = criar
    ? novaSenha
      ? "Nova senha"
      : "Criar conta"
    : "Login";
  $("ok").textContent = criar ? "Salvar e entrar" : "Entrar";
  $("esqueci").hidden = criar;
  if (perfil.nome && !$("pessoa").value) $("pessoa").value = perfil.nome;
  tela();
  refeicoes();
}
onhashchange = () => {
  $("aviso").textContent = "";
  rota();
};
$("maisA").onclick = () => item();
$("vt").onclick = () => (location.hash = "treino");
$("vd").onclick = () => (location.hash = "dieta");
$("voltar").onclick = () => (location.hash = "menu");
$("sair").onclick = () => {
  aberto = false;
  $("senha").value = "";
  history.replaceState(null, "", location.pathname);
  rota();
};
$("esqueci").onclick = () => {
  novaSenha = true;
  $("senha").value = "";
  rota();
};
const resumo = async (t) =>
  [
    ...new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)),
    ),
  ]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
$("fp").onsubmit = async (e) => {
  e.preventDefault();
  const nome = $("pessoa").value.trim(),
    senha = $("senha").value;
  if (!nome) return;
  try {
    if (!perfil.hash || novaSenha) {
      const sal = crypto.randomUUID(),
        novo = { nome, sal, hash: await resumo(sal + senha) };
      await gravarP(novo);
      perfil = novo;
      novaSenha = false;
    } else if (
      nome.toLowerCase() !== perfil.nome.toLowerCase() ||
      (await resumo(perfil.sal + senha)) !== perfil.hash
    ) {
      $("aviso").textContent = "Usuário ou senha incorretos.";
      return;
    }
    aberto = true;
    $("senha").value = "";
    $("aviso").textContent = "";
    location.hash = "menu";
    rota();
  } catch (err) {
    $("aviso").textContent = "Não foi possível entrar. Tente de novo.";
  }
};
$("fd").onsubmit = async (e) => {
  e.preventDefault();
  const lista = lerItens();
  if (lista.some((a) => !a.n || !a.g)) {
    $("aviso").textContent = "Preencha o alimento e as gramas.";
    return;
  }
  const antiga = comidas.find((c) => c.id === edD),
    idAtual = edD,
    dia = sel,
    ref = $("ref").value;
  const novos = ia ? lista.filter((a) => a.falta) : [];
  if (novos.length) {
    $("sd").disabled = true;
    $("aviso").textContent = "Calculando as calorias…";
    try {
      const r = await ia.json(
        "Para cada alimento da lista JSON abaixo, estime os valores por 100 g como é normalmente consumido (cozido, se for o caso). Responda só com um array JSON na mesma ordem, cada item [kcal, proteina_g, carboidrato_g, gordura_g], apenas números. Se não for um alimento, use null no lugar do item. Lista: " +
          JSON.stringify(novos.map((a) => a.n)),
      );
      novos.forEach((a, k) => {
        const v = r[k];
        if (
          !Array.isArray(v) ||
          v.length !== 4 ||
          !v.every((x) => Number.isFinite(x) && x >= 0 && x <= 900)
        )
          throw 0;
        a.v = v;
        a.e = true;
      });
    } catch (err) {
      ia = null;
      previa();
      $("sd").disabled = false;
      $("aviso").textContent =
        "Não consegui calcular agora. Confira o nome do alimento ou preencha os valores de 100 g.";
      return;
    }
  }
  lista.forEach((a) => delete a.falta);
  $("sd").disabled = true;
  try {
    await gravarD(
      idAtual ||
        Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      {
        dia,
        ref,
        itens: lista,
        ...(antiga && antiga.comida ? { comida: antiga.comida } : {}),
      },
    );
    limparD();
    $("aviso").textContent = "Refeição salva.";
  } catch (err) {
    $("aviso").textContent = "Não foi possível salvar. Tente de novo.";
  }
  $("sd").disabled = false;
};
function mover(n) {
  const d = data(sel);
  d.setDate(d.getDate() + n);
  sel = iso(d);
  limpar();
  limparD();
  tela();
  refeicoes();
}
$("ant").onclick = () => mover(-7);
$("prox").onclick = () => mover(7);
$("nome").oninput = ultima;
$("mais").onclick = () => {
  const r = $("series").lastElementChild,
    [c, n] = r.querySelectorAll("input");
  linha({ t: "v", carga: c.value, reps: n.value });
};
$("f").onsubmit = async (e) => {
  e.preventDefault();
  if (!$("nome").value.trim()) return;
  const nome = $("nome").value.trim();
  let sets = [...$("series").children].map((r) => ({
    t: r.querySelector("select").value,
    carga: r.querySelectorAll("input")[0].value.trim(),
    reps: r.querySelectorAll("input")[1].value,
  }));
  const antes = editando
    ? null
    : juntar(
        itens.filter(
          (i) => i.dia === sel && i.nome.toLowerCase() === nome.toLowerCase(),
        ),
      )[0];
  if (antes) sets = [...antes.sets, ...sets];
  const ids = editando || (antes ? antes.ids : []);
  const id =
    ids[0] || Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const v = { dia: sel, nome, sets };
  $("salvar").disabled = true;
  try {
    await gravar(id, v);
    for (const outro of ids.slice(1)) await apagar(outro);
    limpar();
    $("aviso").textContent = "Exercício salvo.";
  } catch (err) {
    $("aviso").textContent = "Não foi possível salvar. Tente de novo.";
  }
  $("salvar").disabled = false;
};
function local() {
  const K = "treinos";
  try {
    itens = JSON.parse(localStorage.getItem(K)) || [];
  } catch (e) {}
  const set = (n) => {
    localStorage.setItem(K, JSON.stringify(n));
    itens = n;
    tela();
  };
  gravar = async (id, v) =>
    set([...itens.filter((i) => i.id !== id), { ...v, id }]);
  apagar = async (id) => set(itens.filter((i) => i.id !== id));
  const ler = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) || d;
    } catch (e) {
      return d;
    }
  };
  comidas = ler("dieta", []);
  const g = ler("perfil", {});
  perfil = typeof g === "string" ? { nome: g } : g;
  const setD = (n) => {
    localStorage.setItem("dieta", JSON.stringify(n));
    comidas = n;
    tela();
    refeicoes();
  };
  gravarD = async (id, v) =>
    setD([...comidas.filter((i) => i.id !== id), { ...v, id }]);
  apagarD = async (id) => setD(comidas.filter((i) => i.id !== id));
  gravarP = async (n) => localStorage.setItem("perfil", JSON.stringify(n));
  $("salvar").disabled = $("sd").disabled = $("ok").disabled = false;
  rota();
  $("aviso").textContent = "Seus dados ficam salvos só neste navegador.";
}
async function iniciar() {
  const db = window.claude && (await claude.use("db")),
    user = db && (await claude.use("user"));
  const uid = user && (await user.id());
  if (!uid) return local();
  const base = "data/users/" + uid;
  gravar = (id, v) => db.doc(base + "/" + id).set(v);
  apagar = (id) => db.doc(base + "/" + id).delete();
  const erro = () => {
    $("aviso").textContent =
      "Não foi possível carregar seus dados. Abra a página de novo.";
  };
  const bd = base + "/lists/dieta",
    ficha = db.doc(base + "/lists/perfil/eu");
  gravarD = (id, v) => db.doc(bd + "/" + id).set(v);
  apagarD = (id) => db.doc(bd + "/" + id).delete();
  gravarP = (n) => ficha.set(n);
  db.collection(bd).onSnapshot((s) => {
    comidas = s.docs.map((d) => ({ ...d.data(), id: d.id }));
    $("sd").disabled = false;
    tela();
    refeicoes();
  }, erro);
  ficha.onSnapshot((s) => {
    const primeira = $("ok").disabled;
    if (s.exists) perfil = { ...s.data() };
    else if (s.metadata && s.metadata.fromCache) return;
    $("ok").disabled = false;
    $("aviso").textContent = "";
    if (primeira) rota();
  }, erro);
  db.collection(base).onSnapshot(
    (s) => {
      itens = s.docs.map((d) => ({ ...d.data(), id: d.id }));
      $("salvar").disabled = false;
      tela();
    },
    () => {
      $("aviso").textContent =
        "Não foi possível carregar seus treinos. Abra a página de novo.";
    },
  );
}
limpar();
limparD();
rota();
iniciar().catch(local);
