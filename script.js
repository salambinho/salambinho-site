(() => {
  "use strict";
  const WHATSAPP_NUMBER = "5521959193229";
  const MAPS_DESTINATION = "Rua Cosme, 1270, Shangri-lá, Rio de Janeiro";
  const form = document.getElementById("order-form");
  const errorBox = document.getElementById("form-error");
  const statusBox = document.getElementById("send-status");

  // Vídeo: toca sozinho ao aparecer na tela e pausa ao sair
  const rv = document.getElementById("result-video");
  const soundBtn = document.getElementById("sound-btn");
  if (rv) {
    rv.muted = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting && en.intersectionRatio >= 0.5) {
            const p = rv.play(); if (p && p.catch) p.catch(() => {});
          } else if (!en.isIntersecting || en.intersectionRatio < 0.2) {
            rv.pause();
          }
        });
      }, {threshold: [0, 0.2, 0.5, 0.75]}).observe(rv);
    }
    soundBtn.addEventListener("click", () => {
      rv.muted = false; rv.currentTime = 0; rv.play().catch(() => {});
      soundBtn.hidden = true;
    });
    rv.addEventListener("volumechange", () => { soundBtn.hidden = !rv.muted; });
  }
  document.getElementById("year").textContent = new Date().getFullYear();
  document.querySelectorAll('a[href*="google.com/maps"]').forEach(a => {
    a.href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(MAPS_DESTINATION);
  });

  function buildMessage(o) {
    return [
      "Olá! Gostaria de solicitar um atendimento no Lava Jato do Salambinho.",
      "",
      "*Nome:* " + o.nome,
      "*WhatsApp:* " + o.whatsapp,
      "*Veículo:* " + o.veiculo,
      "*Serviços desejados:* " + o.servicos.join(", "),
      "*Observações:* " + (o.observacoes || "Não informado"),
      "",
      "Vou enviar a foto atual do veículo aqui na conversa em seguida.",
      "Por favor, avalie a foto, estime o tempo e combine comigo quando posso levar o veículo.",
      "O pagamento será combinado quando eu chegar."
    ].join("\n");
  }
  function validate(d) {
    const digits = d.whatsapp.replace(/\D/g, "");
    if (!d.nome || !d.whatsapp || !d.veiculo) return "Preencha seu nome, WhatsApp e tipo/modelo do veículo.";
    if (/\b(barco|lancha|navio|veleiro|iate|canoa|avi[aã]o|aeronave|helic[oó]ptero|jet\s?ski)\b/i.test(d.veiculo)) return "Este atendimento é destinado a veículos terrestres.";
    if (digits.length < 10 || digits.length > 13) return "Confira o número de WhatsApp informado.";
    if (!d.servicos.length) return "Selecione pelo menos um serviço desejado.";
    if (!document.getElementById("consentimento").checked) return "É necessário autorizar o envio dos dados pelo WhatsApp.";
    return "";
  }
  form.addEventListener("submit", event => {
    event.preventDefault();
    errorBox.textContent = "";
    statusBox.className = "send-status";
    const f = new FormData(form);
    const order = {
      nome: String(f.get("nome") || "").trim(),
      whatsapp: String(f.get("whatsapp") || "").trim(),
      veiculo: String(f.get("veiculo") || "").trim(),
      servicos: f.getAll("servicos"),
      observacoes: String(f.get("observacoes") || "").trim()
    };
    const err = validate(order);
    if (err) { errorBox.textContent = err; return; }
    const msg = buildMessage(order);
    const url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
    statusBox.innerHTML =
      '<p style="margin:0 0 10px"><b>Mensagem pronta!</b> Toque no botão abaixo para abrir o WhatsApp e enviar. Depois, mande também a foto do veículo.</p>' +
      '<a class="wa-btn" id="wa-link" href="' + url + '" target="_blank" rel="noopener noreferrer">Abrir WhatsApp e enviar ↗</a>' +
      '<button type="button" class="copy-btn" id="copy-msg">Copiar mensagem</button>' +
      '<p style="margin:10px 0 0;font-size:11px;color:#aaa">Se o WhatsApp não abrir, copie a mensagem e envie para (21) 95919-3229.</p>';
    statusBox.className = "send-status show";
    statusBox.scrollIntoView({behavior: "smooth", block: "center"});
    document.getElementById("copy-msg").addEventListener("click", async e => {
      try { await navigator.clipboard.writeText(msg); e.target.textContent = "Mensagem copiada ✓"; }
      catch (_) {
        const t = document.createElement("textarea"); t.value = msg; document.body.appendChild(t); t.select();
        try { document.execCommand("copy"); e.target.textContent = "Mensagem copiada ✓"; } catch (__) { e.target.textContent = "Não foi possível copiar"; }
        t.remove();
      }
    });
    // tenta abrir automaticamente; se o navegador bloquear, o botão acima funciona com um toque
    try { document.getElementById("wa-link").click(); } catch (_) {}
  });
})();