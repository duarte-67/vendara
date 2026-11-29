// Configurações da VENDARA. Edite só este arquivo para ligar o que falta.
window.VENDARA_CONFIG = {
  // Número do WhatsApp com DDI + DDD, só dígitos. Ex.: "5567999999999".
  // Vazio = os botões de WhatsApp ficam escondidos.
  WHATSAPP: "",

  // Endereço do servidor da IA (Cloudflare Worker). Vazio = o chat usa
  // a busca local no catálogo (data/catalog.json), sem IA generativa.
  API_URL: "",

  // Seu código de afiliado da Amazon (ex.: "meucodigo-20"). Entra nos links de busca.
  AMAZON_TAG: "",

  // Lojas que aparecem nos botões dos produtos.
  STORES: { ml: true, shopee: true, amazon: true }
};
