(() => {
  "use strict";

  const CFG = Object.assign(
    { WHATSAPP: "", API_URL: "", AMAZON_TAG: "", STORES: { ml: true, shopee: true, amazon: true } },
    window.VENDARA_CONFIG || {}
  );

  const log = document.getElementById("chat-log");
  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");
  const chipsBox = document.getElementById("chips");

  let catalog = [];
  const history = [];

  /* ---------- WhatsApp ---------- */
  const waDigits = String(CFG.WHATSAPP).replace(/\D/g, "");
  if (waDigits) {
    const text = encodeURIComponent("Oi! Vim pelo site da VENDARA e quero ajuda para escolher um produto.");
    document.querySelectorAll("[data-wa]").forEach((a) => {
      a.href = `https://wa.me/${waDigits}?text=${text}`;
      a.hidden = false;
    });
  }

  /* ---------- Texto ---------- */
  const norm = (s) =>
    String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s]/g, " ");

  const STOP = new Set(
    "de da do das dos para pra por com sem um uma uns umas que quero queria preciso procuro comprar compra buscar busco ver tem tenho o a os as e ou em no na nos nas meu minha meus minhas mais muito bom boa bem me ajuda ajudar voce gostaria".split(" ")
  );

  const stem = (t) => {
    let w = t.length > 3 && t.endsWith("s") ? t.slice(0, -1) : t;
    return w.length > 5 ? w.slice(0, 5) : w;
  };
  const tokens = (s) => norm(s).split(/\s+/).filter((t) => t.length > 2 && !STOP.has(t));

  const GREETING = /^(oi|ola|opa|eai|e ai|bom dia|boa tarde|boa noite|hello|hi)\b/;

  /* ---------- Busca local no catálogo ---------- */
  function search(query) {
    const qs = [...new Set(tokens(query).map(stem))];
    if (!qs.length) return [];
    return catalog
      .map((p) => {
        const tagStems = new Set(p.tags.flatMap((t) => tokens(t)).map(stem));
        const textStems = new Set(tokens(`${p.nome} ${p.categoria} ${p.descricao}`).map(stem));
        let score = 0;
        qs.forEach((q) => {
          if (tagStems.has(q)) score += 3;
          else if (textStems.has(q)) score += 1;
        });
        return { p, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.p);
  }

  /* ---------- Links das lojas ---------- */
  function storeLinks(p) {
    const q = p.busca || p.nome;
    const slug = norm(q).trim().replace(/\s+/g, "-");
    const amazon = `https://www.amazon.com.br/s?k=${encodeURIComponent(q)}` + (CFG.AMAZON_TAG ? `&tag=${encodeURIComponent(CFG.AMAZON_TAG)}` : "");
    const l = p.links || {};
    return [
      CFG.STORES.ml && { key: "ml", label: "no Mercado Livre", url: l.ml || `https://lista.mercadolivre.com.br/${slug}` },
      CFG.STORES.shopee && { key: "shopee", label: "na Shopee", url: l.shopee || `https://shopee.com.br/search?keyword=${encodeURIComponent(q)}` },
      CFG.STORES.amazon && { key: "amazon", label: "na Amazon", url: l.amazon || amazon },
    ].filter(Boolean);
  }

  /* ---------- Interface ---------- */
  function scrollDown() { log.scrollTop = log.scrollHeight; }

  function addMsg(text, who) {
    const d = document.createElement("div");
    d.className = `msg msg--${who}`;
    d.textContent = text;
    log.appendChild(d);
    scrollDown();
    return d;
  }

  function addCard(p) {
    const c = document.createElement("article");
    c.className = "pcard";
    const h = document.createElement("h4");
    h.textContent = p.nome;
    const cat = document.createElement("small");
    cat.textContent = p.categoria;
    const desc = document.createElement("p");
    desc.textContent = p.descricao;
    const row = document.createElement("div");
    row.className = "pcard__stores";
    storeLinks(p).forEach((s) => {
      const a = document.createElement("a");
      a.className = `store store--${s.key}`;
      a.href = s.url;
      a.target = "_blank";
      a.rel = "sponsored noopener";
      a.textContent = `Ver ${s.label}`;
      row.appendChild(a);
    });
    c.append(h, cat, desc, row);
    log.appendChild(c);
    scrollDown();
  }

  function typing() {
    const d = document.createElement("div");
    d.className = "msg msg--bot typing";
    d.setAttribute("aria-label", "A VENDARA está digitando");
    d.innerHTML = "<i></i><i></i><i></i>";
    log.appendChild(d);
    scrollDown();
    return d;
  }

  function showChips(list) {
    chipsBox.replaceChildren();
    list.forEach((txt) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = txt;
      b.addEventListener("click", () => send(txt));
      chipsBox.appendChild(b);
    });
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- Resposta ---------- */
  async function reply(message) {
    // Com servidor de IA configurado, usa ele. Se falhar, cai na busca local.
    if (CFG.API_URL) {
      try {
        const res = await fetch(CFG.API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message, history: history.slice(-10) }),
        });
        if (!res.ok) throw new Error("api");
        const data = await res.json();
        const items = (data.productIds || []).map((id) => catalog.find((p) => p.id === id)).filter(Boolean);
        return { text: data.reply, items };
      } catch (_) { /* segue para a busca local */ }
    }

    if (GREETING.test(norm(message).trim()) && tokens(message).length <= 1) {
      return { text: "Olá! Eu sou a VENDARA. Me conta o que você quer comprar e eu indico onde procurar.", items: [], chips: true };
    }
    const items = search(message);
    if (!items.length) {
      return {
        text: "Ainda não tenho uma indicação para isso. Me conta um pouco mais: qual é o produto, para quem é ou onde vai usar? Ou escolha uma sugestão abaixo.",
        items: [],
        chips: true,
      };
    }
    const n = items.length;
    return {
      text: n === 1
        ? "Encontrei esta opção para você. Abra a loja que preferir para ver preços e avaliações."
        : `Encontrei ${n} opções que combinam com o que você pediu. Abra a loja que preferir para ver preços e avaliações.`,
      items,
      follow: "Quer refinar? Me diga para quem é ou o que mais importa: preço, marca ou durabilidade.",
    };
  }

  async function send(raw) {
    const message = raw.trim();
    if (!message) return;
    addMsg(message, "me");
    history.push({ role: "user", content: message });
    input.value = "";
    chipsBox.replaceChildren();

    const t = typing();
    const [r] = await Promise.all([reply(message), wait(550)]);
    t.remove();

    addMsg(r.text, "bot");
    history.push({ role: "assistant", content: r.text });
    (r.items || []).forEach(addCard);
    if (r.follow) addMsg(r.follow, "bot");
    showChips(suggestions());
  }

  function suggestions() {
    return ["Fone bluetooth", "Air fryer", "Secador de cabelo", "Treino em casa", "Capinha de celular"];
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    send(input.value);
  });

  /* ---------- Início ---------- */
  fetch("data/catalog.json")
    .then((r) => r.json())
    .then((d) => { catalog = d.produtos || []; })
    .catch(() => {
      addMsg("Não consegui carregar o catálogo agora. Recarregue a página para tentar de novo.", "bot");
    });

  addMsg("Olá! Eu sou a VENDARA. O que você quer comprar hoje?", "bot");
  showChips(suggestions());
})();
