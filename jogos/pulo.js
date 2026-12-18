const cvs = document.getElementById('gameCanvas');
const ctx = cvs.getContext('2d');
const chaoY = 280;

const catalogoRoupas = {
  classico: {
    nome: 'Clássico', raridade: 'Tradicional', preco: 0,
    bone: '#e53935', camisa: '#e53935', macacao: '#1565c0',
    poderNome: 'Super Salto', poderDesc: 'Salto 35% mais alto por 10s', duracao: 600
  },
  explorador: {
    nome: 'Explorador', raridade: 'Tradicional', preco: 120,
    bone: '#6d4c41', camisa: '#8d6e63', macacao: '#33691e',
    poderNome: 'Ímã de Moedas', poderDesc: 'Atrai moedas próximas por 12s', duracao: 720
  },
  soldado: {
    nome: 'Camuflado', raridade: 'Tradicional', preco: 220,
    bone: '#33691e', camisa: '#558b2f', macacao: '#1b5e20',
    poderNome: 'Artilharia Pesada', poderDesc: 'Tiros rápidos infinitos por 10s', duracao: 600
  },
  pirata: {
    nome: 'Corsário', raridade: 'Tradicional', preco: 300,
    bone: '#212121', camisa: '#ffffff', macacao: '#b71c1c',
    poderNome: 'Tesouro Dobrado', poderDesc: 'Moedas valem 2x por 12s', duracao: 720
  },
  cria_rio: {
    nome: 'Cria do Morro', raridade: 'Lendária', preco: 500,
    bone: '#ffea00', camisa: '#00c853', macacao: '#2962ff',
    poderNome: 'Fúria Carioca', poderDesc: 'Velocidade + Escudo por 12s', duracao: 720
  },
  espartano: {
    nome: 'Rei Espartano', raridade: 'Lendária', preco: 650,
    bone: '#ffd600', camisa: '#b71c1c', macacao: '#5d4037',
    poderNome: 'Escudo de Ares', poderDesc: 'Invencibilidade total por 10s', duracao: 600
  },
  ciborgue: {
    nome: 'Ciborgue 2099', raridade: 'Lendária', preco: 850,
    bone: '#00e5ff', camisa: '#263238', macacao: '#00838f',
    poderNome: 'Jato & Laser', poderDesc: 'Combustível infinito + Laser por 10s', duracao: 600
  }
};

const fasesConfig = [
  {
    nome: 'Terra', icone: '🌱', tema: 'terra', ceuDia: '#4fc3f7', chao: '#8d5524', topo: '#43a047',
    grav: 0.64, pulo: -13.2, largura: 4000,
    buracos: [{ x: 640, w: 95 }, { x: 2650, w: 120 }],
    lagos: [{ x: 1520, w: 280 }],
    trincheiras: [],
    montanhaRussa: { inicioX: 1920, fimX: 2480, baseY: 165 },
    plataformas: [
      { x: 280, y: 205, w: 130 }, { x: 610, y: 175, w: 140 },
      { x: 1020, y: 190, w: 150 }, { x: 2630, y: 175, w: 170 }
    ],
    inimigos: [
      { x: 450, min: 340, max: 580, vx: 2.0, tipo: 'comum' },
      { x: 1180, min: 1020, max: 1460, vx: 2.3, tipo: 'bola' },
      { x: 2980, min: 2820, max: 3320, vx: 2.6, tipo: 'fogo' }
    ],
    canoX: 850, carroX: 1220, tanqueX: 3150, caixaArmaX: 980, bossX: 3650,
    bossNome: 'Rei Tartaruga', bossTipo: 'tartaruga', bossHp: 6
  },
  {
    nome: 'Água', icone: '💧', tema: 'agua', ceuDia: '#0288d1', chao: '#006064', topo: '#26c6da',
    grav: 0.42, pulo: -11.0, largura: 4000,
    buracos: [],
    lagos: [{ x: 350, w: 520 }, { x: 1250, w: 580 }, { x: 2250, w: 560 }],
    trincheiras: [],
    montanhaRussa: { inicioX: 2900, fimX: 3360, baseY: 160 },
    plataformas: [
      { x: 460, y: 185, w: 140 }, { x: 960, y: 180, w: 150 },
      { x: 1450, y: 175, w: 160 }, { x: 2420, y: 175, w: 160 }
    ],
    inimigos: [
      { x: 1050, min: 900, max: 1220, vx: 2.2, tipo: 'bola' },
      { x: 1980, min: 1860, max: 2210, vx: 2.6, tipo: 'comum' }
    ],
    canoX: 1080, carroX: 1920, tanqueX: 3250, caixaArmaX: 1150, bossX: 3650,
    bossNome: 'Polvo Abissal', bossTipo: 'polvo', bossHp: 7
  },
  {
    nome: 'Ar', icone: '☁️', tema: 'ar', ceuDia: '#81d4fa', chao: '#cfd8dc', topo: '#ffffff',
    grav: 0.54, pulo: -13.6, largura: 4000,
    buracos: [{ x: 440, w: 380 }, { x: 1420, w: 420 }],
    lagos: [{ x: 2250, w: 260 }],
    trincheiras: [],
    montanhaRussa: { inicioX: 2620, fimX: 3220, baseY: 150 },
    plataformas: [
      { x: 460, y: 210, w: 120 }, { x: 630, y: 165, w: 120 },
      { x: 1450, y: 200, w: 130 }, { x: 1640, y: 155, w: 130 }
    ],
    inimigos: [
      { x: 1050, min: 880, max: 1350, vx: 2.8, tipo: 'fogo' },
      { x: 2020, min: 1880, max: 2210, vx: 3.1, tipo: 'atirador' }
    ],
    canoX: 1140, carroX: 1920, tanqueX: 3320, caixaArmaX: 950, bossX: 3650,
    bossNome: 'Gárgula dos Ventos', bossTipo: 'gargula', bossHp: 8
  },
  {
    nome: 'Fogo', icone: '🔥', tema: 'fogo', ceuDia: '#4e1616', chao: '#212121', topo: '#ff3d00',
    grav: 0.65, pulo: -13.3, largura: 4100,
    buracos: [{ x: 460, w: 140 }, { x: 1220, w: 160 }, { x: 2780, w: 150 }],
    lagos: [],
    trincheiras: [{ x: 1620, w: 150, h: 26 }],
    montanhaRussa: { inicioX: 1950, fimX: 2550, baseY: 160 },
    plataformas: [
      { x: 470, y: 190, w: 120 }, { x: 1240, y: 175, w: 130 }, { x: 2800, y: 185, w: 130 }
    ],
    inimigos: [
      { x: 780, min: 640, max: 1140, vx: 3.1, tipo: 'fogo' },
      { x: 1520, min: 1400, max: 1880, vx: 3.4, tipo: 'fogo' },
      { x: 3150, min: 2980, max: 3450, vx: 3.6, tipo: 'bola' }
    ],
    canoX: 840, carroX: 1440, tanqueX: 3250, caixaArmaX: 1720, bossX: 3720,
    bossNome: 'Dragão Supremo', bossTipo: 'dragao', bossHp: 9
  },
  {
    nome: 'Brasil (Rio)', icone: '🇧🇷', tema: 'brasil', ceuDia: '#29b6f6', chao: '#4e342e', topo: '#2e7d32',
    grav: 0.65, pulo: -13.4, largura: 4300,
    buracos: [{ x: 960, w: 110 }],
    lagos: [{ x: 1550, w: 300 }],
    trincheiras: [{ x: 2020, w: 150, h: 28 }],
    montanhaRussa: { inicioX: 2350, fimX: 2980, baseY: 160 },
    plataformas: [
      { x: 340, y: 205, w: 150 }, { x: 640, y: 170, w: 150 }, { x: 950, y: 185, w: 140 },
      { x: 1320, y: 175, w: 160 }, { x: 3150, y: 185, w: 160 }
    ],
    inimigos: [
      { x: 520, min: 380, max: 880, vx: 2.4, tipo: 'atirador' },
      { x: 1240, min: 1100, max: 1480, vx: 2.7, tipo: 'atirador' },
      { x: 2240, min: 2190, max: 2320, vx: 2.8, tipo: 'fogo' },
      { x: 3320, min: 3100, max: 3650, vx: 3.1, tipo: 'atirador' }
    ],
    canoX: 780, carroX: 1160, tanqueX: 3380, caixaArmaX: 460, bossX: 3920,
    bossNome: 'Chefão do Morro (Bazuca)', bossTipo: 'chefao_rio', bossHp: 11
  },
  {
    nome: 'Zona de Guerra', icone: '🪖', tema: 'guerra', ceuDia: '#607d8b', chao: '#3e2723', topo: '#4b5320',
    grav: 0.65, pulo: -13.2, largura: 4300,
    buracos: [{ x: 1180, w: 130 }],
    lagos: [],
    trincheiras: [
      { x: 460, w: 160, h: 30 }, { x: 920, w: 160, h: 30 },
      { x: 1680, w: 180, h: 30 }, { x: 2880, w: 170, h: 30 }
    ],
    montanhaRussa: { inicioX: 2050, fimX: 2650, baseY: 165 },
    plataformas: [
      { x: 720, y: 190, w: 140 }, { x: 1420, y: 175, w: 150 }, { x: 3180, y: 180, w: 150 }
    ],
    inimigos: [
      { x: 680, min: 630, max: 890, vx: 2.6, tipo: 'atirador' },
      { x: 1380, min: 1320, max: 1640, vx: 2.8, tipo: 'atirador' },
      { x: 3280, min: 3120, max: 3650, vx: 3.2, tipo: 'atirador' }
    ],
    canoX: 840, carroX: 1350, tanqueX: 1880, caixaArmaX: 390, bossX: 3920,
    bossNome: 'General Blindado', bossTipo: 'general', bossHp: 11
  },
  {
    nome: 'Esparta', icone: '🛡️', tema: 'esparta', ceuDia: '#ffb74d', chao: '#8d6e63', topo: '#d4af37',
    grav: 0.65, pulo: -13.4, largura: 4200,
    buracos: [{ x: 780, w: 120 }],
    lagos: [{ x: 1580, w: 280 }],
    trincheiras: [],
    montanhaRussa: { inicioX: 2050, fimX: 2650, baseY: 160 },
    plataformas: [
      { x: 380, y: 200, w: 140 }, { x: 760, y: 175, w: 150 }, { x: 2950, y: 180, w: 160 }
    ],
    inimigos: [
      { x: 560, min: 420, max: 740, vx: 2.8, tipo: 'espartano' },
      { x: 1180, min: 980, max: 1480, vx: 3.1, tipo: 'espartano' },
      { x: 3180, min: 2980, max: 3580, vx: 3.4, tipo: 'espartano' }
    ],
    canoX: 980, carroX: 1360, tanqueX: 3320, caixaArmaX: 1200, bossX: 3850,
    bossNome: 'Comandante Leónidas', bossTipo: 'espartano_boss', bossHp: 12
  },
  {
    nome: 'Aldeia Indígena', icone: '🏹', tema: 'indigena', ceuDia: '#4db6ac', chao: '#5d4037', topo: '#2e7d32',
    grav: 0.64, pulo: -13.5, largura: 4200,
    buracos: [],
    lagos: [{ x: 720, w: 300 }, { x: 1750, w: 300 }],
    trincheiras: [{ x: 1320, w: 130, h: 24 }],
    montanhaRussa: { inicioX: 2220, fimX: 2820, baseY: 160 },
    plataformas: [
      { x: 320, y: 200, w: 140 }, { x: 1120, y: 175, w: 150 }, { x: 3050, y: 180, w: 160 }
    ],
    inimigos: [
      { x: 520, min: 380, max: 680, vx: 2.7, tipo: 'indigena' },
      { x: 1180, min: 1050, max: 1290, vx: 3.0, tipo: 'indigena' },
      { x: 3150, min: 2920, max: 3550, vx: 3.4, tipo: 'indigena' }
    ],
    canoX: 1060, carroX: 1500, tanqueX: 3350, caixaArmaX: 540, bossX: 3850,
    bossNome: 'Cacique Guardião', bossTipo: 'indigena_boss', bossHp: 12
  },
  {
    nome: 'Navio Pirata', icone: '🏴‍☠️', tema: 'navio', ceuDia: '#0288d1', chao: '#4e342e', topo: '#8d6e63',
    grav: 0.65, pulo: -13.5, largura: 4300,
    buracos: [{ x: 780, w: 130 }, { x: 2650, w: 150 }],
    lagos: [{ x: 1450, w: 320 }],
    trincheiras: [],
    montanhaRussa: { inicioX: 1920, fimX: 2520, baseY: 155 },
    plataformas: [
      { x: 350, y: 195, w: 150 }, { x: 760, y: 170, w: 150 }, { x: 2980, y: 180, w: 160 }
    ],
    inimigos: [
      { x: 560, min: 420, max: 740, vx: 2.9, tipo: 'pirata' },
      { x: 1120, min: 940, max: 1380, vx: 3.2, tipo: 'bola' },
      { x: 3150, min: 2920, max: 3580, vx: 3.5, tipo: 'pirata' }
    ],
    canoX: 940, carroX: 1250, tanqueX: 3380, caixaArmaX: 500, bossX: 3920,
    bossNome: 'Capitão Barba Negra', bossTipo: 'pirata_boss', bossHp: 13
  }
];

let ilhasDesbloqueadas = parseInt(localStorage.getItem('ilhas_lib') || '0', 10);
let ilhaAtual = 0;
let vidasGlobais = 3;
let moedasTotais = parseInt(localStorage.getItem('pulo_moedas') || '0', 10);
let recorde = parseInt(localStorage.getItem('rec_pulo') || '0', 10);
let roupasDesbloqueadas = JSON.parse(localStorage.getItem('pulo_roupas') || '["classico"]');
let roupaAtual = localStorage.getItem('pulo_roupa_eq') || 'classico';

let noSubterraneo = false;
let cavernasColetadas = {};
let cameraX = 0;
let frame = 0;
let estadoPlayer = 'paraquedas';
let poderTimer = 0;
let poderCooldown = 0;

// Clima: 'dia', 'noite', 'chuva'
const climasLista = ['dia', 'noite', 'chuva'];
let climaAtual = 'dia';
let timerClima = 1100;
let flashRaio = 0;
const gotasChuva = Array.from({ length: 90 }, () => ({
  x: Math.random() * cvs.width,
  y: Math.random() * cvs.height,
  vel: 8 + Math.random() * 5
}));
const player = {
  x: 110, y: 40, w: 30, h: 42, vx: 0, vy: 0,
  noChao: false, dir: 1, arma: false, municao: 0,
  veiculo: null, nadando: false, jatoAtivo: false,
  combustivelJato: 100
};
const teclas = { esq: false, dir: false, baixo: false, cima: false };
let plataformas = [];
let buracos = [];
let lagos = [];
let trincheiras = [];
let montanhaRussa = null;
let estilingue = { x: 240, y: chaoY - 42, ang: -0.6, forca: 14, mirando: false, mx: 350, my: 180 };
let inimigos = [];
let projeteisInimigos = [];
let tirosJogador = [];
let moedas = [];
let cano = {};
let carro = null;
let tanque = null;
let itemJetpack = null;
let caixaArma = null;
let aviaoEntrada = null;
let avioesBomba = [];
let bombas = [];
let explosoes = [];
let passaros = [];
let boss = {};

function mostrarBanner(texto, tipo = 'ok', duracao = 2500) {
  const banner = document.getElementById('banner-pulo');
  if (!banner) return;
  banner.innerText = texto;
  banner.className = tipo === 'erro' ? 'banner-status erro' : 'banner-status';
  if (duracao > 0) {
    setTimeout(() => banner.classList.add('oculto'), duracao);
  }
}

function atualizarBotoesIlhas() {
  const barra = document.getElementById('barra-ilhas');
  if (!barra) return;
  barra.innerHTML = fasesConfig.map((f, i) => {
    const bloq = i > ilhasDesbloqueadas;
    return `<button class="btn-mini ${i === ilhaAtual ? 'ativo' : ''}" ${bloq ? 'disabled' : ''} onclick="selecionarIlha(${i})">${bloq ? '🔒 ' : f.icone + ' '}${f.nome}</button>`;
  }).join('');
}

function renderizarGuardaRoupa() {
  const cont = document.getElementById('lista-roupas-ui');
  if (!cont) return;
  cont.innerHTML = Object.keys(catalogoRoupas).map(id => {
    const r = catalogoRoupas[id];
    const desbloq = roupasDesbloqueadas.includes(id);
    const equipada = roupaAtual === id;
    const classeCard = `card-roupa ${r.raridade === 'Lendária' ? 'lendaria' : ''} ${equipada ? 'equipada' : ''}`;
    const btnAcao = equipada
      ? `<button class="btn-mini ativo" disabled>Equipada</button>`
      : desbloq
        ? `<button class="btn-mini" onclick="equiparRoupa('${id}')">Equipar</button>`
        : `<button class="btn-mini" onclick="comprarRoupa('${id}')">Comprar (${r.preco} 🪙)</button>`;
    return `<div class="${classeCard}"> <strong>${r.nome}</strong> <span style="color:${r.raridade === 'Lendária' ? '#ffd600' : '#80cbc4'}">[${r.raridade}]</span><br> <small>⚡ ${r.poderNome}: ${r.poderDesc}</small><br><br> ${btnAcao} </div>`;
  }).join('');
}

function alternarGuardaRoupa() {
  const painel = document.getElementById('painel-guarda-roupa');
  if (!painel) return;
  painel.classList.toggle('oculto');
  renderizarGuardaRoupa();
}

function comprarRoupa(id) {
  const r = catalogoRoupas[id];
  if (!r || roupasDesbloqueadas.includes(id)) return;
  if (moedasTotais < r.preco) {
    mostrarBanner(`🪙 Moedas insuficientes! Você precisa de ${r.preco} moedas.`, 'erro', 2200);
    return;
  }
  moedasTotais -= r.preco;
  roupasDesbloqueadas.push(id);
  localStorage.setItem('pulo_moedas', moedasTotais);
  localStorage.setItem('pulo_roupas', JSON.stringify(roupasDesbloqueadas));
  equiparRoupa(id);
  atualizarHUD();
  mostrarBanner(`👕 Roupa ${r.nome} desbloqueada!`, 'ok', 2200);
}

function equiparRoupa(id) {
  if (!roupasDesbloqueadas.includes(id)) return;
  roupaAtual = id;
  localStorage.setItem('pulo_roupa_eq', id);
  renderizarGuardaRoupa();
}

function ativarPoderRoupa() {
  if (estadoPlayer !== 'vivo' && estadoPlayer !== 'paraquedas') return;
  if (poderTimer > 0 || poderCooldown > 0) return;
  const r = catalogoRoupas[roupaAtual];
  poderTimer = r.duracao;
  poderCooldown = r.duracao + 420;
  mostrarBanner(`⚡ Poder Ativado: ${r.poderNome}!`, 'ok', 2000);
}

function alternarClimaManual() {
  const idx = climasLista.indexOf(climaAtual);
  climaAtual = climasLista[(idx + 1) % climasLista.length];
  timerClima = 1100;
  const rotulos = { dia: '☀️ Dia Ensolarado', noite: '🌙 Noite Estrelada', chuva: '🌧️ Chuva' };
  mostrarBanner(`Clima: ${rotulos[climaAtual]}`, 'ok', 1500);
}

function alternarMochilaJato() {
  if (estadoPlayer !== 'vivo' || player.combustivelJato <= 0) return;
  player.jatoAtivo = !player.jatoAtivo;
  mostrarBanner(player.jatoAtivo ? '🚀 Mochila a Jato LIGADA! Segure W/Cima para voar.' : '🚀 Mochila a Jato desligada.', 'ok', 1800);
}

function carregarFase(comAviao = true) {
  const cfg = fasesConfig[ilhaAtual];
  noSubterraneo = false;
  cameraX = 0;
  player.veiculo = null;
  player.nadando = false;
  player.vx = 0;
  player.vy = 0;
  projeteisInimigos = [];
  tirosJogador = [];
  bombas = [];
  explosoes = [];

  if (comAviao) {
    estadoPlayer = 'paraquedas';
    player.x = 120;
    player.y = 42;
    aviaoEntrada = { x: -80, y: 32, vx: 6.8 };
  } else {
    estadoPlayer = 'vivo';
    player.x = 100;
    player.y = 180;
    aviaoEntrada = null;
  }

  document.getElementById('nome-ilha').innerText = cfg.nome;
  buracos = JSON.parse(JSON.stringify(cfg.buracos));
  lagos = JSON.parse(JSON.stringify(cfg.lagos || []));
  trincheiras = JSON.parse(JSON.stringify(cfg.trincheiras || []));
  plataformas = cfg.plataformas.map(p => ({ ...p, h: 16 }));

  if (cfg.montanhaRussa) {
    montanhaRussa = {
      x: cfg.montanhaRussa.inicioX,
      inicioX: cfg.montanhaRussa.inicioX,
      fimX: cfg.montanhaRussa.fimX,
      w: cfg.montanhaRussa.fimX - cfg.montanhaRussa.inicioX,
      baseY: cfg.montanhaRussa.baseY,
      carrinhoX: cfg.montanhaRussa.inicioX + 10,
      carrinhoY: chaoY - 14
    };
  } else {
    montanhaRussa = null;
  }

  inimigos = cfg.inimigos.map(e => ({
    ...e, y: chaoY - 34, w: 30, h: 34, vivo: true, cooldown: 60 + Math.floor(Math.random() * 60)
  }));
  cano = { x: cfg.canoX, y: chaoY - 50, w: 48, h: 50 };
  carro = { x: cfg.carroX, y: chaoY - 34, w: 68, h: 34, ativo: true };
  tanque = { x: cfg.tanqueX, y: chaoY - 40, w: 80, h: 40, ativo: true };
  caixaArma = { x: cfg.caixaArmaX, y: chaoY - 26, w: 26, h: 26, pega: false };
  itemJetpack = { x: cfg.canoX + 120, y: chaoY - 28, w: 26, h: 28, pega: false };
  estilingue = { x: 230, y: chaoY - 42, ang: -0.65, forca: 14, mirando: false, mx: 350, my: 160 };
  passaros = Array.from({ length: 12 }, (_, i) => ({
    x: 250 + i * 320,
    y: 45 + (i % 4) * 24,
    vx: i % 2 === 0 ? 1.4 : -1.4,
    asa: i * 1.2
  }));
  avioesBomba = cfg.tema === 'guerra'
    ? [{ x: 900, y: 42, vx: -3.5, cooldown: 90 }, { x: 2400, y: 52, vx: -4.0, cooldown: 110 }]
    : [];
  moedas = [];
  for (let x = 220; x < cfg.largura - 450; x += 145) {
    moedas.push({ x, y: (x % 290 === 0) ? 135 : 230, r: 9, pega: false });
  }
  boss = {
    x: cfg.bossX, y: chaoY - 82, w: 72, h: 82,
    hp: cfg.bossHp, maxHp: cfg.bossHp, vx: -2.4, vivo: true,
    bossNome: cfg.bossNome, bossTipo: cfg.bossTipo, cooldownTiro: 80
  };
  atualizarBotoesIlhas();
  atualizarHUD();
}

function entrarSubterraneo() {
  noSubterraneo = true;
  player.veiculo = null;
  document.getElementById('nome-ilha').innerText = fasesConfig[ilhaAtual].nome + ' (Caverna 🕳️)';
  player.x = 60;
  player.y = 100;
  cameraX = 0;
  buracos = [];
  lagos = [];
  trincheiras = [];
  inimigos = [];
  projeteisInimigos = [];
  avioesBomba = [];
  bombas = [];
  plataformas = [{ x: 180, y: 190, w: 380, h: 16 }];
  const jaPegou = !!cavernasColetadas[ilhaAtual];
  moedas = [];
  if (!jaPegou) {
    for (let x = 140; x <= 580; x += 44) {
      moedas.push({ x, y: 150, r: 9, pega: false });
      moedas.push({ x, y: 235, r: 9, pega: false });
    }
  } else {
    mostrarBanner('🕳️ Você já coletou todas as moedas deste túnel!', 'ok', 2000);
  }
  cano = { x: 640, y: chaoY - 50, w: 48, h: 50 };
}

function matarPlayer() {
  if (estadoPlayer !== 'vivo' && estadoPlayer !== 'paraquedas') return;
  if (poderTimer > 0 && (roupaAtual === 'espartano' || roupaAtual === 'cria_rio')) {
    return;
  }
  if (player.veiculo) {
    player.veiculo = null;
    player.vy = -10;
    mostrarBanner('💥 O veículo foi destruído, mas você escapou!', 'erro', 2000);
    return;
  }
  vidasGlobais--;
  atualizarHUD();
  if (vidasGlobais <= 0) {
    vidasGlobais = 3;
    ilhasDesbloqueadas = 0;
    ilhaAtual = 0;
    cavernasColetadas = {};
    localStorage.setItem('ilhas_lib', '0');
    mostrarBanner('💀 Você perdeu as 3 vidas! Todos os módulos foram reiniciados.', 'erro', 3500);
    carregarFase(true);
    return;
  }
  estadoPlayer = 'subindo_asas';
  player.vy = 0;
  mostrarBanner(`🪽 Você perdeu 1 vida (${vidasGlobais} restantes)! Subindo ao céu...`, 'erro', 2200);
}

function entrarOuSairVeiculo() {
  if (noSubterraneo || estadoPlayer !== 'vivo') return;
  if (player.veiculo) {
    player.veiculo = null;
    player.vy = -7;
    mostrarBanner('🚶 Você saiu do veículo.', 'ok', 1500);
    return;
  }
  if (tanque && tanque.ativo && Math.hypot(player.x - tanque.x, player.y - tanque.y) < 75) {
    player.veiculo = 'tanque';
    player.x = tanque.x;
    player.y = tanque.y - 10;
    mostrarBanner('🪖 Pilotando Tanque Blindado! Aperte F para disparar o canhão.', 'ok', 2400);
    return;
  }
  if (carro && carro.ativo && Math.hypot(player.x - carro.x, player.y - carro.y) < 68) {
    player.veiculo = 'carro';
    player.x = carro.x;
    player.y = carro.y - 10;
    mostrarBanner('🚗 Dirigindo Carro Esportivo! Aperte E para sair.', 'ok', 2200);
    return;
  }
  if (montanhaRussa && Math.hypot(player.x - montanhaRussa.carrinhoX, player.y - montanhaRussa.carrinhoY) < 75) {
    player.veiculo = 'montanha_russa';
    montanhaRussa.carrinhoX = montanhaRussa.inicioX + 10;
    mostrarBanner('🎢 Embarcou na Montanha-Russa!', 'ok', 2000);
  }
}

function atirarJogador() {
  if (estadoPlayer !== 'vivo' && estadoPlayer !== 'paraquedas') return;
  if (player.veiculo === 'tanque') {
    tirosJogador.push({
      x: player.dir === 1 ? player.x + 76 : player.x - 16,
      y: player.y + 8,
      vx: player.dir * 11,
      vy: -2.2,
      tipo: 'canhao'
    });
    return;
  }
  const modoInfinito = poderTimer > 0 && (roupaAtual === 'soldado' || roupaAtual === 'ciborgue');
  if (player.arma || modoInfinito) {
    if (!modoInfinito) {
      player.municao--;
      if (player.municao <= 0) player.arma = false;
    }
    const laser = poderTimer > 0 && roupaAtual === 'ciborgue';
    tirosJogador.push({
      x: player.dir === 1 ? player.x + player.w : player.x - 12,
      y: player.y + 18,
      vx: player.dir * (laser ? 13.5 : 10),
      vy: 0,
      tipo: laser ? 'laser' : 'bala'
    });
    atualizarHUD();
    return;
  }
  // Disparo Padrão do Estilingue (com mira calculada)
  const vx = Math.cos(estilingue.ang) * estilingue.forca;
  const vy = Math.sin(estilingue.ang) * estilingue.forca;
  tirosJogador.push({
    x: player.x + player.w / 2,
    y: player.y + 14,
    vx,
    vy,
    tipo: 'pedra_estilingue'
  });
}

function selecionarIlha(idx) {
  if (idx <= ilhasDesbloqueadas) {
    ilhaAtual = idx;
    carregarFase(true);
  }
}

function pular() {
  if (estadoPlayer === 'paraquedas') {
    estadoPlayer = 'vivo';
    return;
  }
  if (estadoPlayer !== 'vivo') return;
  if (player.nadando) {
    player.vy = -6.8;
    return;
  }
  if (player.jatoAtivo && player.combustivelJato > 0) {
    player.vy = -7.5;
    return;
  }
  if (player.noChao) {
    const bonusSalto = (poderTimer > 0 && roupaAtual === 'classico') ? 1.32 : 1;
    player.vy = fasesConfig[ilhaAtual].pulo * bonusSalto;
    player.noChao = false;
  }
}

// Mira do Estilingue com Mouse
cvs.addEventListener('mousemove', e => {
  const rect = cvs.getBoundingClientRect();
  const scaleX = cvs.width / rect.width;
  const scaleY = cvs.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX + cameraX;
  const my = (e.clientY - rect.top) * scaleY;
  estilingue.mx = mx;
  estilingue.my = my;
  const dx = mx - (player.x + player.w / 2);
  const dy = my - (player.y + 14);
  estilingue.ang = Math.atan2(dy, dx);
  estilingue.forca = Math.max(8, Math.min(18, Math.hypot(dx, dy) * 0.06));
  player.dir = dx >= 0 ? 1 : -1;
});

cvs.addEventListener('mousedown', e => {
  if (e.button === 0) {
    estilingue.mirando = true;
  }
});

cvs.addEventListener('mouseup', e => {
  if (e.button === 0 && estilingue.mirando) {
    estilingue.mirando = false;
    atirarJogador();
  }
});

document.addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') teclas.esq = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') teclas.dir = true;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') teclas.baixo = true;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') teclas.cima = true;
  if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') pular();
  if (e.key === 'e' || e.key === 'E') entrarOuSairVeiculo();
  if (e.key === 'f' || e.key === 'F' || e.key === 'Shift') atirarJogador();
  if (e.key === 'q' || e.key === 'Q') ativarPoderRoupa();
  if (e.key === 'r' || e.key === 'R') alternarGuardaRoupa();
  if (e.key === 'j' || e.key === 'J') alternarMochilaJato();
  if (e.key === 'v' || e.key === 'V') alternarClimaManual();
});

document.addEventListener('keyup', e => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') teclas.esq = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') teclas.dir = false;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') teclas.baixo = false;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') teclas.cima = false;
});

function bindTouch(id, prop) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('touchstart', e => { e.preventDefault(); teclas[prop] = true; });
  el.addEventListener('touchend', e => { e.preventDefault(); teclas[prop] = false; });
  el.addEventListener('mousedown', () => teclas[prop] = true);
  el.addEventListener('mouseup', () => teclas[prop] = false);
}

bindTouch('t-esq', 'esq');
bindTouch('t-dir', 'dir');
bindTouch('t-baixo', 'baixo');

const btnPuloTouch = document.getElementById('t-pulo');
if (btnPuloTouch) {
  btnPuloTouch.addEventListener('touchstart', e => { e.preventDefault(); pular(); });
  btnPuloTouch.addEventListener('mousedown', pular);
}

const btnAtirarTouch = document.getElementById('t-atirar');
if (btnAtirarTouch) {
  btnAtirarTouch.addEventListener('touchstart', e => { e.preventDefault(); atirarJogador(); });
  btnAtirarTouch.addEventListener('mousedown', atirarJogador);
}

function sobreBuracoAtual(px = player.x, pw = player.w) {
  return buracos.some(b => px + 10 > b.x && px + pw - 10 < b.x + b.w);
}

function noLagoAtual(px = player.x, pw = player.w) {
  return lagos.find(l => px + pw * 0.5 > l.x && px + pw * 0.5 < l.x + l.w);
}

function dentroTrincheira(px = player.x, pw = player.w) {
  return trincheiras.find(t => px + pw * 0.5 > t.x && px + pw * 0.5 < t.x + t.w);
}

function alturaTrilhoMontanhaRussa(mr, x) {
  const progresso = (x - mr.inicioX) / (mr.fimX - mr.inicioX);
  return mr.baseY - Math.sin(progresso * Math.PI * 3) * 48;
}

function atualizar() {
  frame++;
  const cfg = fasesConfig[ilhaAtual];
  timerClima--;
  if (timerClima <= 0) {
    alternarClimaManual();
  }
  if (climaAtual === 'chuva' && Math.random() < 0.005) {
    flashRaio = 6;
  }
  if (flashRaio > 0) flashRaio--;
  if (poderTimer > 0) {
    poderTimer--;
    if (poderTimer === 0) atualizarHUD();
  }
  if (poderCooldown > 0) {
    poderCooldown--;
    if (poderCooldown === 0) atualizarHUD();
  }
  if (aviaoEntrada && aviaoEntrada.x < cfg.largura + 250) {
    aviaoEntrada.x += aviaoEntrada.vx;
  }
  passaros.forEach(p => {
    p.x += p.vx;
    p.asa += 0.25;
    if (p.x < -60) p.x = cfg.largura + 60;
    if (p.x > cfg.largura + 60) p.x = -60;
  });

  // Ao morrer, sobe de asas até o céu e reinicia caindo de paraquedas
  if (estadoPlayer === 'subindo_asas') {
    player.y -= 4.2;
    player.x += Math.sin(frame * 0.15) * 1.5;
    if (player.y < -50) {
      carregarFase(true);
    }
    desenhar(cfg);
    requestAnimationFrame(atualizar);
    return;
  }

  // Combustível da Mochila a Jato
  const jatoInfinito = poderTimer > 0 && roupaAtual === 'ciborgue';
  if (player.jatoAtivo && (teclas.cima || !player.noChao)) {
    if (player.combustivelJato > 0 || jatoInfinito) {
      if (teclas.cima) player.vy = Math.max(-7.5, player.vy - 0.9);
      if (!jatoInfinito) player.combustivelJato = Math.max(0, player.combustivelJato - 0.35);
      if (frame % 15 === 0) atualizarHUD();
    } else {
      player.jatoAtivo = false;
    }
  } else if (player.noChao && player.combustivelJato < 100) {
    player.combustivelJato = Math.min(100, player.combustivelJato + 0.4);
    if (frame % 20 === 0) atualizarHUD();
  }

  // Movimento na Montanha-Russa
  if (player.veiculo === 'montanha_russa' && montanhaRussa) {
    montanhaRussa.carrinhoX += 7.5;
    montanhaRussa.carrinhoY = alturaTrilhoMontanhaRussa(montanhaRussa, montanhaRussa.carrinhoX) - 18;
    player.x = montanhaRussa.carrinhoX + 10;
    player.y = montanhaRussa.carrinhoY - 24;
    player.dir = 1;
    if (montanhaRussa.carrinhoX >= montanhaRussa.fimX - 30) {
      player.veiculo = null;
      player.vy = -10;
      mostrarBanner('🎢 Fim do trilho da Montanha-Russa!', 'ok', 1800);
    }
  } else {
    const velMax = player.veiculo === 'tanque' ? 4.2
      : player.veiculo === 'carro' ? 8.2
      : (poderTimer > 0 && roupaAtual === 'cria_rio' ? 6.8 : 4.8);
    if (teclas.esq) {
      player.vx = -velMax;
      player.dir = -1;
    } else if (teclas.dir) {
      player.vx = velMax;
      player.dir = 1;
    } else {
      player.vx *= 0.8;
    }
    player.x = Math.max(10, Math.min(cfg.largura - 40, player.x + player.vx));
    const lago = noLagoAtual();
    player.nadando = !!(lago && player.y + player.h > chaoY - 6 && !player.veiculo);
    if (estadoPlayer === 'paraquedas') {
      player.vy = 1.6;
      player.y += player.vy;
    } else if (player.nadando) {
      player.vy += cfg.grav * 0.25;
      if (teclas.baixo) player.vy += 0.45;
      player.vy *= 0.88;
      player.y += player.vy;
      if (player.y + player.h > chaoY + 46) {
        player.y = chaoY + 46 - player.h;
        player.vy = 0;
      }
    } else {
      player.vy += cfg.grav;
      player.y += player.vy;
    }
    player.noChao = false;
    const trinc = dentroTrincheira();
    const pisoAtual = trinc ? chaoY + trinc.h : chaoY;
    if (!lago && !sobreBuracoAtual() && player.y + player.h >= pisoAtual && player.y + player.h <= pisoAtual + 26) {
      player.y = pisoAtual - player.h;
      player.vy = 0;
      player.noChao = true;
      if (estadoPlayer === 'paraquedas') estadoPlayer = 'vivo';
    }
    if (player.veiculo === 'carro' && carro) {
      carro.x = player.x;
      carro.y = player.y + player.h - carro.h;
      if (sobreBuracoAtual(carro.x, carro.w)) matarPlayer();
    } else if (player.veiculo === 'tanque' && tanque) {
      tanque.x = player.x;
      tanque.y = player.y + player.h - tanque.h;
      if (sobreBuracoAtual(tanque.x, tanque.w)) matarPlayer();
    }
    if (player.y > cvs.height + 35) {
      matarPlayer();
    }
    plataformas.forEach(p => {
      if (
        player.vy >= 0 &&
        player.x + player.w > p.x &&
        player.x < p.x + p.w &&
        player.y + player.h >= p.y &&
        player.y + player.h <= p.y + 18
      ) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.noChao = true;
        if (estadoPlayer === 'paraquedas') estadoPlayer = 'vivo';
      }
    });
  }

  // Entrada/Saída do Cano Subterrâneo
  if (
    player.x + player.w > cano.x &&
    player.x < cano.x + cano.w &&
    player.y + player.h >= cano.y &&
    player.y + player.h <= cano.y + 16
  ) {
    player.y = cano.y - player.h;
    player.vy = 0;
    player.noChao = true;
    if (teclas.baixo) {
      teclas.baixo = false;
      if (!noSubterraneo) {
        entrarSubterraneo();
      } else {
        if (moedas.every(m => m.pega)) {
          cavernasColetadas[ilhaAtual] = true;
        }
        const xSaida = cfg.canoX + 65;
        carregarFase(false);
        player.x = xSaida;
      }
    }
  }

  if (!noSubterraneo && caixaArma && !caixaArma.pega && Math.hypot(player.x - caixaArma.x, player.y - caixaArma.y) < 38) {
    caixaArma.pega = true;
    player.arma = true;
    player.municao += 18;
    atualizarHUD();
    mostrarBanner('🔫 Arma coletada (+18 tiros)! Aperte F para atirar.', 'ok', 2500);
  }

  if (!noSubterraneo && itemJetpack && !itemJetpack.pega && Math.hypot(player.x - itemJetpack.x, player.y - itemJetpack.y) < 38) {
    itemJetpack.pega = true;
    player.combustivelJato = 100;
    player.jatoAtivo = true;
    atualizarHUD();
    mostrarBanner('🚀 Mochila a Jato coletada! Segure W/Cima para voar ou J para alternar.', 'ok', 2600);
  }

  const imaAtivo = poderTimer > 0 && roupaAtual === 'explorador';
  const multMoeda = (poderTimer > 0 && roupaAtual === 'pirata') ? 20 : 10;
  moedas.forEach(m => {
    if (m.pega) return;
    if (imaAtivo && Math.hypot(player.x - m.x, player.y - m.y) < 170) {
      m.x += (player.x - m.x) * 0.14;
      m.y += (player.y - m.y) * 0.14;
    }
    if (Math.hypot(player.x + 15 - m.x, player.y + 21 - m.y) < 26) {
      m.pega = true;
      moedasTotais += multMoeda;
      localStorage.setItem('pulo_moedas', moedasTotais);
      atualizarHUD();
    }
  });
  if (noSubterraneo && moedas.length > 0 && moedas.every(m => m.pega)) {
    cavernasColetadas[ilhaAtual] = true;
  }

  // Tiros do Jogador (Estilingue, Pistola, Laser e Canhão do Tanque)
  for (let i = tirosJogador.length - 1; i >= 0; i--) {
    const t = tirosJogador[i];
    t.x += t.vx;
    if (t.tipo === 'pedra_estilingue' || t.tipo === 'canhao') {
      t.vy += 0.35;
      t.y += t.vy;
    }
    if (Math.abs(t.x - player.x) > 700 || t.y > chaoY + 10) {
      if (t.tipo === 'canhao') explosoes.push({ x: t.x, y: t.y, r: 34, vida: 16 });
      tirosJogador.splice(i, 1);
      continue;
    }
    let acertou = false;
    inimigos.forEach(e => {
      if (e.vivo && t.x > e.x && t.x < e.x + e.w && t.y > e.y && t.y < e.y + e.h) {
        e.vivo = false;
        moedasTotais += 15;
        localStorage.setItem('pulo_moedas', moedasTotais);
        atualizarHUD();
        if (t.tipo === 'canhao') explosoes.push({ x: e.x, y: e.y, r: 34, vida: 16 });
        if (t.tipo !== 'laser') acertou = true;
      }
    });
    if (!noSubterraneo && boss.vivo && t.x > boss.x && t.x < boss.x + boss.w && t.y > boss.y && t.y < boss.y + boss.h) {
      boss.hp -= (t.tipo === 'canhao' || t.tipo === 'laser') ? 2 : 1;
      acertou = true;
      if (t.tipo === 'canhao') explosoes.push({ x: t.x, y: t.y, r: 36, vida: 16 });
      verificarMorteBoss();
    }
    if (acertou) tirosJogador.splice(i, 1);
  }

  // Aviões Bombardeiros (Módulo Guerra)
  avioesBomba.forEach(av => {
    av.x += av.vx;
    if (av.x < -140) av.x = cfg.largura + 120;
    av.cooldown--;
    if (av.cooldown <= 0 && Math.abs(av.x - player.x) < 460) {
      av.cooldown = 115;
      bombas.push({ x: av.x + 28, y: av.y + 18, vy: 2.0 });
    }
  });
  for (let i = bombas.length - 1; i >= 0; i--) {
    const b = bombas[i];
    b.vy += 0.25;
    b.y += b.vy;
    if (Math.hypot(player.x + 15 - b.x, player.y + 20 - b.y) < 30) {
      explosoes.push({ x: b.x, y: b.y, r: 34, vida: 18 });
      bombas.splice(i, 1);
      if (!dentroTrincheira()) matarPlayer();
      continue;
    }
    if (b.y >= chaoY) {
      explosoes.push({ x: b.x, y: chaoY, r: 36, vida: 18 });
      bombas.splice(i, 1);
    }
  }
  for (let i = explosoes.length - 1; i >= 0; i--) {
    explosoes[i].vida--;
    if (explosoes[i].vida <= 0) explosoes.splice(i, 1);
  }

  // Inimigos e seus projéteis
  inimigos.forEach(e => {
    if (!e.vivo) return;
    e.x += e.vx;
    if (e.x < e.min || e.x > e.max) e.vx *= -1;
    e.cooldown--;
    if (e.cooldown <= 0 && Math.abs(e.x - player.x) < 460) {
      e.cooldown = 115;
      const dirTiro = player.x < e.x ? -1 : 1;
      if (e.tipo === 'bola') {
        projeteisInimigos.push({ x: e.x + 15, y: e.y + 12, vx: dirTiro * 4.2, vy: -4.8, tipo: 'bola' });
      } else if (e.tipo === 'fogo') {
        projeteisInimigos.push({ x: e.x + 15, y: e.y + 14, vx: dirTiro * 5.2, vy: 0, tipo: 'fogo' });
      } else if (['atirador', 'espartano', 'indigena', 'pirata'].includes(e.tipo)) {
        projeteisInimigos.push({ x: e.x + 15, y: e.y + 14, vx: dirTiro * 6.0, vy: 0, tipo: e.tipo });
      }
    }
    if (
      player.x + player.w - 4 > e.x &&
      player.x + 4 < e.x + e.w &&
      player.y + player.h > e.y &&
      player.y < e.y + e.h
    ) {
      if (player.veiculo === 'tanque' || player.veiculo === 'carro') {
        e.vivo = false;
        moedasTotais += 25;
        localStorage.setItem('pulo_moedas', moedasTotais);
        atualizarHUD();
      } else if (player.vy > 0 && player.y + player.h - player.vy <= e.y + 16) {
        e.vivo = false;
        player.vy = -11;
        moedasTotais += 25;
        localStorage.setItem('pulo_moedas', moedasTotais);
        atualizarHUD();
      } else {
        matarPlayer();
      }
    }
  });
  for (let i = projeteisInimigos.length - 1; i >= 0; i--) {
    const p = projeteisInimigos[i];
    p.x += p.vx;
    if (p.tipo === 'bola') {
      p.vy += 0.28;
      p.y += p.vy;
      if (p.y >= chaoY - 6) p.vy = -5.0;
    }
    if (Math.hypot(player.x + 15 - p.x, player.y + 20 - p.y) < 20) {
      projeteisInimigos.splice(i, 1);
      if (player.veiculo !== 'tanque' && !dentroTrincheira()) {
        matarPlayer();
      }
      continue;
    }
    if (Math.abs(p.x - player.x) > 720) projeteisInimigos.splice(i, 1);
  }

  // Chefão e Quique Contínuo na Cabeça
  if (!noSubterraneo && boss.vivo && player.x > cfg.bossX - 580) {
    boss.x += boss.vx;
    if (boss.x < cfg.bossX - 240 || boss.x > cfg.bossX + 160) {
      boss.vx *= -1;
    }
    boss.cooldownTiro--;
    if (boss.cooldownTiro <= 0) {
      boss.cooldownTiro = 95;
      const dirB = player.x < boss.x ? -1 : 1;
      const tipoProj = boss.bossTipo === 'chefao_rio' ? 'bazuca' : 'fogo';
      projeteisInimigos.push({ x: boss.x + 25, y: boss.y + 38, vx: dirB * 5.8, vy: 0, tipo: tipoProj });
    }
    if (
      player.x + player.w > boss.x &&
      player.x < boss.x + boss.w &&
      player.y + player.h > boss.y &&
      player.y < boss.y + boss.h
    ) {
      if (player.vy > 0 && player.y + player.h - player.vy <= boss.y + 28) {
        boss.hp--;
        player.y = boss.y - player.h - 2;
        player.vy = -12.8;
        moedasTotais += 35;
        localStorage.setItem('pulo_moedas', moedasTotais);
        atualizarHUD();
        verificarMorteBoss();
      } else if (player.veiculo === 'tanque') {
        boss.hp -= 2;
        player.x -= boss.vx * 8;
        verificarMorteBoss();
      } else {
        matarPlayer();
      }
    }
  }

  if (!noSubterraneo) {
    cameraX = Math.max(0, Math.min(player.x - 240, cfg.largura - cvs.width));
  }
  desenhar(cfg);
  requestAnimationFrame(atualizar);
}

function verificarMorteBoss() {
  if (boss.hp > 0 || !boss.vivo) return;
  boss.vivo = false;
  moedasTotais += 250;
  localStorage.setItem('pulo_moedas', moedasTotais);
  atualizarHUD();
  if (ilhaAtual === ilhasDesbloqueadas && ilhasDesbloqueadas < fasesConfig.length - 1) {
    ilhasDesbloqueadas++;
    localStorage.setItem('ilhas_lib', ilhasDesbloqueadas);
  }
  mostrarBanner(`🏆 ${boss.bossNome} derrotado! +250 moedas!`, 'ok', 2200);
  setTimeout(() => {
    selecionarIlha(Math.min(ilhaAtual + 1, fasesConfig.length - 1));
  }, 2200);
}

// ==========================================
// RENDERIZAÇÃO REALISTA (CENÁRIOS, INIMIGOS E VEÍCULOS)
// ==========================================
function desenharCeuEClima(cfg) {
  const gradCeu = ctx.createLinearGradient(0, 0, 0, chaoY);
  if (noSubterraneo) {
    gradCeu.addColorStop(0, '#090910');
    gradCeu.addColorStop(1, '#1c1c2b');
  } else if (flashRaio > 0) {
    gradCeu.addColorStop(0, '#cfd8dc');
    gradCeu.addColorStop(1, '#ffffff');
  } else if (climaAtual === 'noite') {
    gradCeu.addColorStop(0, '#040814');
    gradCeu.addColorStop(1, '#14213d');
  } else if (climaAtual === 'chuva') {
    gradCeu.addColorStop(0, '#1f2937');
    gradCeu.addColorStop(1, '#4b5563');
  } else {
    gradCeu.addColorStop(0, '#1565c0');
    gradCeu.addColorStop(1, cfg.ceuDia);
  }
  ctx.fillStyle = gradCeu;
  ctx.fillRect(0, 0, cvs.width, cvs.height);

  if (!noSubterraneo) {
    if (climaAtual === 'dia') {
      ctx.save();
      ctx.shadowColor = '#ffd600';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#fff59d';
      ctx.beginPath();
      ctx.arc(680, 52, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (climaAtual === 'noite') {
      ctx.fillStyle = '#ffffff';
      for (let s = 0; s < 28; s++) {
        ctx.fillRect((s * 83) % cvs.width, (s * 37) % 160, 2, 2);
      }
      ctx.save();
      ctx.shadowColor = '#e0f7fa';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#f5f5f5';
      ctx.beginPath();
      ctx.arc(680, 52, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function desenharPassaros() {
  if (noSubterraneo) return;
  passaros.forEach(ps => {
    const px = ps.x - cameraX * 0.45;
    if (px < -40 || px > cvs.width + 40) return;
    const bater = Math.sin(frame * 0.25 + ps.asa) * 7;
    ctx.strokeStyle = climaAtual === 'noite' ? '#90caf9' : '#263238';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(px - 11, ps.y + bater);
    ctx.quadraticCurveTo(px - 5, ps.y - 6, px, ps.y);
    ctx.quadraticCurveTo(px + 5, ps.y - 6, px + 11, ps.y + bater);
    ctx.stroke();
  });
}

function desenharChuva() {
  if (noSubterraneo || climaAtual !== 'chuva') return;
  ctx.strokeStyle = 'rgba(179, 229, 252, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  gotasChuva.forEach(g => {
    g.x -= 2.5;
    g.y += g.vel;
    if (g.y > cvs.height) {
      g.y = -10;
      g.x = Math.random() * (cvs.width + 80);
    }
    ctx.moveTo(g.x, g.y);
    ctx.lineTo(g.x - 4, g.y + 12);
  });
  ctx.stroke();
}

function desenharInimigoRealista(e) {
  const passo = Math.sin(frame * 0.25 + e.x) * 3;
  const olhandoEsq = e.vx < 0;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(e.x + 15, e.y + e.h, 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  if (e.tipo === 'bola' || e.tipo === 'fogo') {
    const corCorpo = e.tipo === 'fogo' ? '#c62828' : '#4a148c';
    ctx.fillStyle = corCorpo;
    ctx.beginPath();
    ctx.arc(e.x + 15, e.y + 18, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff9c4';
    ctx.beginPath();
    ctx.moveTo(e.x + 6, e.y + 8);
    ctx.lineTo(e.x + 2, e.y - 2);
    ctx.lineTo(e.x + 11, e.y + 6);
    ctx.moveTo(e.x + 24, e.y + 8);
    ctx.lineTo(e.x + 28, e.y - 2);
    ctx.lineTo(e.x + 19, e.y + 6);
    ctx.fill();
    ctx.fillStyle = '#ffea00';
    ctx.beginPath();
    ctx.arc(e.x + 10, e.y + 15, 3, 0, Math.PI * 2);
    ctx.arc(e.x + 20, e.y + 15, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.fillRect(e.x + 9, e.y + 14, 2, 2);
    ctx.fillRect(e.x + 19, e.y + 14, 2, 2);
    ctx.fillStyle = '#212121';
    ctx.beginPath();
    ctx.ellipse(e.x + 9 + passo, e.y + 30, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(e.x + 21 - passo, e.y + 30, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  const pele = e.tipo === 'indigena' ? '#c68642' : '#f1c27d';
  const roupa = e.tipo === 'espartano' ? '#b71c1c'
    : e.tipo === 'indigena' ? '#8d6e63'
    : e.tipo === 'pirata' ? '#263238'
    : '#33691e';
  ctx.fillStyle = e.tipo === 'espartano' || e.tipo === 'indigena' ? pele : '#1b2631';
  ctx.beginPath();
  ctx.roundRect(e.x + 9 + passo, e.y + 20, 4, 12, 2);
  ctx.roundRect(e.x + 17 - passo, e.y + 20, 4, 12, 2);
  ctx.fill();
  ctx.fillStyle = roupa;
  ctx.beginPath();
  ctx.roundRect(e.x + 8, e.y + 10, 14, 12, 4);
  ctx.fill();
  ctx.fillStyle = pele;
  ctx.beginPath();
  ctx.arc(e.x + 15, e.y + 6, 5.5, 0, Math.PI * 2);
  ctx.fill();

  if (e.tipo === 'espartano') {
    ctx.fillStyle = '#ffd600';
    ctx.beginPath();
    ctx.arc(e.x + 15, e.y + 5, 6, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#d50000';
    ctx.fillRect(e.x + 12, e.y - 3, 6, 4);
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(olhandoEsq ? e.x + 8 : e.x + 22, e.y + 16, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.tipo === 'indigena') {
    ctx.fillStyle = '#ff1744';
    ctx.fillRect(e.x + 11, e.y - 3, 3, 5);
    ctx.fillStyle = '#ffea00';
    ctx.fillRect(e.x + 15, e.y - 4, 3, 6);
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(olhandoEsq ? e.x + 7 : e.x + 23, e.y + 15, 7, -1.2, 1.2);
    ctx.stroke();
  } else if (e.tipo === 'pirata') {
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.moveTo(e.x + 6, e.y + 3);
    ctx.quadraticCurveTo(e.x + 15, e.y - 5, e.x + 24, e.y + 3);
    ctx.fill();
  } else {
    ctx.fillStyle = '#111';
    ctx.fillRect(olhandoEsq ? e.x - 2 : e.x + 16, e.y + 13, 15, 3.5);
  }
}

function desenharVeiculosECenarioEspecial(cfg) {
  if (!noSubterraneo && estilingue) {
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(estilingue.x + 12, estilingue.y + 42);
    ctx.lineTo(estilingue.x + 12, estilingue.y + 20);
    ctx.lineTo(estilingue.x + 2, estilingue.y);
    ctx.moveTo(estilingue.x + 12, estilingue.y + 20);
    ctx.lineTo(estilingue.x + 22, estilingue.y);
    ctx.stroke();
    if (estilingue.mirando) {
      const vxSim = Math.cos(estilingue.ang) * estilingue.forca;
      const vySim = Math.sin(estilingue.ang) * estilingue.forca;
      ctx.fillStyle = '#ffea00';
      for (let t = 4; t <= 40; t += 4) {
        const px = player.x + player.w / 2 + vxSim * t;
        const py = player.y + 14 + vySim * t + 0.5 * 0.35 * t * t;
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  if (!noSubterraneo && montanhaRussa) {
    ctx.strokeStyle = '#cfd8dc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(montanhaRussa.x, chaoY);
    ctx.bezierCurveTo(
      montanhaRussa.x + 120, chaoY - 140,
      montanhaRussa.x + 260, chaoY - 140,
      montanhaRussa.x + montanhaRussa.w, chaoY
    );
    ctx.stroke();
    ctx.fillStyle = '#ff1744';
    ctx.beginPath();
    ctx.roundRect(montanhaRussa.carrinhoX, montanhaRussa.carrinhoY - 14, 38, 14, 5);
    ctx.fill();
  }

  if (!noSubterraneo && carro && carro.ativo) {
    ctx.fillStyle = '#d50000';
    ctx.beginPath();
    ctx.roundRect(carro.x, carro.y + 12, carro.w, 16, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(carro.x + 12, carro.y + 12);
    ctx.quadraticCurveTo(carro.x + 28, carro.y - 2, carro.x + 48, carro.y + 12);
    ctx.fill();
    ctx.fillStyle = '#81d4fa';
    ctx.beginPath();
    ctx.roundRect(carro.x + 18, carro.y + 3, 24, 9, 3);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(carro.x + 15, carro.y + 29, 7, 0, Math.PI * 2);
    ctx.arc(carro.x + 51, carro.y + 29, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!noSubterraneo && tanque && tanque.ativo) {
    ctx.fillStyle = '#1b1e1b';
    ctx.beginPath();
    ctx.roundRect(tanque.x, tanque.y + 24, tanque.w, 16, 8);
    ctx.fill();
    ctx.fillStyle = '#3b5323';
    ctx.beginPath();
    ctx.roundRect(tanque.x + 6, tanque.y + 10, tanque.w - 12, 16, 5);
    ctx.roundRect(tanque.x + 18, tanque.y, 34, 12, 5);
    ctx.fill();
    ctx.fillStyle = '#1f2b12';
    ctx.fillRect(tanque.x + 50, tanque.y + 4, 32, 5);
  }
}

function desenhar(cfg) {
  desenharCeuEClima(cfg);
  desenharPassaros();

  if (!noSubterraneo && cfg.tema === 'brasil') {
    const px = 480 - cameraX * 0.25;
    ctx.fillStyle = '#37474f';
    ctx.beginPath();
    ctx.moveTo(px - 120, chaoY);
    ctx.quadraticCurveTo(px, 35, px + 120, chaoY);
    ctx.fill();

    const mx = 190 - cameraX * 0.25;
    ctx.fillStyle = '#2e7d32';
    ctx.beginPath();
    ctx.moveTo(mx - 140, chaoY);
    ctx.lineTo(mx, 95);
    ctx.lineTo(mx + 140, chaoY);
    ctx.fill();

    ctx.strokeStyle = '#eceff1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mx, 105);
    ctx.lineTo(px, 65);
    ctx.stroke();

    const tBondinho = (Math.sin(frame * 0.015) + 1) * 0.5;
    const bx = mx + (px - mx) * tBondinho;
    const by = 105 + (65 - 105) * tBondinho;
    ctx.fillStyle = '#ff1744';
    ctx.beginPath();
    ctx.roundRect(bx - 16, by + 2, 32, 16, 4);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(bx - 12, by + 5, 24, 6);
  }

  ctx.save();
  ctx.translate(-cameraX, 0);
  ctx.fillStyle = noSubterraneo ? '#263238' : cfg.chao;
  ctx.fillRect(0, chaoY, cfg.largura + 300, cvs.height - chaoY);
  ctx.fillStyle = noSubterraneo ? '#546e7a' : cfg.topo;
  ctx.fillRect(0, chaoY - 6, cfg.largura + 300, 14);

  lagos.forEach(l => {
    ctx.fillStyle = 'rgba(0, 176, 255, 0.52)';
    ctx.fillRect(l.x, chaoY - 4, l.w, 54);
  });

  trincheiras.forEach(t => {
    ctx.fillStyle = '#261812';
    ctx.fillRect(t.x, chaoY - 6, t.w, t.h + 6);
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(t.x - 10, chaoY - 12, 14, 12);
    ctx.fillRect(t.x + t.w - 4, chaoY - 12, 14, 12);
  });

  buracos.forEach(b => {
    ctx.fillStyle = cfg.tema === 'fogo' ? '#ff3d00' : (cfg.tema === 'navio' ? '#0277bd' : cfg.ceuDia);
    ctx.fillRect(b.x, chaoY - 6, b.w, cvs.height - chaoY + 6);
  });

  desenharVeiculosECenarioEspecial(cfg);

  if (aviaoEntrada && aviaoEntrada.x < cfg.largura + 150) {
    ctx.fillStyle = '#eceff1';
    ctx.beginPath();
    ctx.roundRect(aviaoEntrada.x, aviaoEntrada.y, 74, 18, 8);
    ctx.fill();
    ctx.fillStyle = '#d50000';
    ctx.fillRect(aviaoEntrada.x + 18, aviaoEntrada.y - 10, 22, 10);
    ctx.fillRect(aviaoEntrada.x, aviaoEntrada.y - 8, 10, 8);
  }

  avioesBomba.forEach(av => {
    ctx.fillStyle = '#37474f';
    ctx.beginPath();
    ctx.roundRect(av.x, av.y, 68, 16, 6);
    ctx.fill();
    ctx.fillStyle = '#b71c1c';
    ctx.fillRect(av.x + 50, av.y - 8, 12, 8);
  });

  bombas.forEach(b => {
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  explosoes.forEach(ex => {
    ctx.fillStyle = 'rgba(255, 111, 0, 0.78)';
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, ex.r, 0, Math.PI * 2);
    ctx.fill();
  });

  plataformas.forEach(p => {
    ctx.fillStyle = noSubterraneo ? '#546e7a' : cfg.topo;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 5);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.stroke();
  });

  ctx.fillStyle = '#2e7d32';
  ctx.fillRect(cano.x + 4, cano.y + 12, cano.w - 8, cano.h - 12);
  ctx.fillStyle = '#43a047';
  ctx.fillRect(cano.x, cano.y, cano.w, 12);
  ctx.strokeStyle = '#000';
  ctx.strokeRect(cano.x, cano.y, cano.w, 12);

  if (!noSubterraneo && caixaArma && !caixaArma.pega) {
    ctx.fillStyle = '#ff6d00';
    ctx.beginPath();
    ctx.roundRect(caixaArma.x, caixaArma.y, caixaArma.w, caixaArma.h, 5);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('🔫', caixaArma.x + 4, caixaArma.y + 18);
  }
  if (!noSubterraneo && itemJetpack && !itemJetpack.pega) {
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.roundRect(itemJetpack.x, itemJetpack.y, itemJetpack.w, itemJetpack.h, 5);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('🚀', itemJetpack.x + 4, itemJetpack.y + 18);
  }

  moedas.forEach(m => {
    if (!m.pega) {
      ctx.fillStyle = '#ffd600';
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ff6f00';
      ctx.stroke();
    }
  });

  inimigos.forEach(e => {
    if (e.vivo) desenharInimigoRealista(e);
  });

  projeteisInimigos.forEach(p => {
    ctx.fillStyle = p.tipo === 'bazuca' ? '#ff3d00' : (p.tipo === 'fogo' ? '#ff9100' : '#ffea00');
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.tipo === 'bazuca' ? 8 : 5, 0, Math.PI * 2);
    ctx.fill();
  });

  tirosJogador.forEach(t => {
    ctx.fillStyle = t.tipo === 'laser' ? '#00e5ff' : (t.tipo === 'canhao' ? '#ff3d00' : '#ffea00');
    if (t.tipo === 'pedra_estilingue' || t.tipo === 'canhao') {
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.tipo === 'canhao' ? 6 : 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(t.x, t.y, t.tipo === 'laser' ? 18 : 10, 4);
    }
  });

  if (!noSubterraneo && boss.vivo) {
    if (boss.bossTipo === 'chefao_rio') {
      ctx.fillStyle = '#263238';
      ctx.beginPath();
      ctx.roundRect(boss.x + 12, boss.y + 24, 48, 58, 8);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(boss.x + 36, boss.y + 13, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffcc80';
      ctx.fillRect(boss.x + 24, boss.y + 9, 22, 6);
      ctx.fillStyle = '#000';
      ctx.fillRect(boss.x + 27, boss.y + 10, 4, 4);
      ctx.fillRect(boss.x + 38, boss.y + 10, 4, 4);
      ctx.fillStyle = '#33691e';
      ctx.fillRect(boss.x - 16, boss.y + 26, 68, 14);
    } else {
      ctx.fillStyle = '#b71c1c';
      ctx.beginPath();
      ctx.roundRect(boss.x + 8, boss.y + 12, 56, 70, 10);
      ctx.fill();
      ctx.fillStyle = '#ffd600';
      ctx.beginPath();
      ctx.roundRect(boss.x + 18, boss.y, 36, 14, 5);
      ctx.fill();
    }
    ctx.fillStyle = '#000';
    ctx.fillRect(boss.x, boss.y - 18, boss.w, 10);
    ctx.fillStyle = '#ff1744';
    ctx.fillRect(boss.x + 2, boss.y - 16, (boss.w - 4) * (boss.hp / boss.maxHp), 6);
  }

  if (estadoPlayer === 'paraquedas') {
    ctx.fillStyle = '#ff1744';
    ctx.beginPath();
    ctx.arc(player.x + 15, player.y - 14, 24, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(player.x - 8, player.y - 14);
    ctx.lineTo(player.x + 10, player.y + 6);
    ctx.moveTo(player.x + 38, player.y - 14);
    ctx.lineTo(player.x + 20, player.y + 6);
    ctx.stroke();
  }

  if (estadoPlayer === 'subindo_asas') {
    const bater = Math.sin(frame * 0.45) * 10;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(player.x + 12, player.y + 18);
    ctx.lineTo(player.x - 22, player.y - 2 + bater);
    ctx.lineTo(player.x - 6, player.y + 28);
    ctx.moveTo(player.x + 18, player.y + 18);
    ctx.lineTo(player.x + 52, player.y - 2 + bater);
    ctx.lineTo(player.x + 36, player.y + 28);
    ctx.fill();
  }

  if (player.jatoAtivo && player.combustivelJato > 0) {
    const jx = player.dir === 1 ? player.x - 2 : player.x + 24;
    ctx.fillStyle = '#37474f';
    ctx.beginPath();
    ctx.roundRect(jx, player.y + 14, 8, 18, 3);
    ctx.fill();
    if (teclas.cima) {
      ctx.fillStyle = '#ff6d00';
      ctx.beginPath();
      ctx.arc(jx + 4, player.y + 35, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const r = catalogoRoupas[roupaAtual] || catalogoRoupas.classico;
  const olhandoDir = player.dir === 1;
  ctx.fillStyle = r.bone;
  ctx.beginPath();
  ctx.roundRect(player.x + 4, player.y, 22, 6, 3);
  ctx.fill();
  ctx.fillRect(olhandoDir ? player.x + 8 : player.x, player.y + 4, 22, 3);

  ctx.fillStyle = '#ffcc80';
  ctx.beginPath();
  ctx.arc(player.x + 15, player.y + 13, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#000';
  ctx.fillRect(olhandoDir ? player.x + 18 : player.x + 9, player.y + 10, 3, 4);

  ctx.fillStyle = r.camisa;
  ctx.beginPath();
  ctx.roundRect(player.x + 5, player.y + 20, 20, 10, 4);
  ctx.fill();

  ctx.fillStyle = r.macacao;
  ctx.beginPath();
  ctx.roundRect(player.x + 8, player.y + 22, 14, 12, 3);
  ctx.fill();

  const passo = (player.noChao && Math.abs(player.vx) > 0.5) ? Math.sin(frame * 0.35) * 4 : 0;
  ctx.fillStyle = r.macacao;
  ctx.fillRect(player.x + 7 + passo, player.y + 34, 6, 8);
  ctx.fillRect(player.x + 17 - passo, player.y + 34, 6, 8);

  if (poderTimer > 0) {
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(player.x - 3, player.y - 3, player.w + 6, player.h + 6);
  }

  ctx.restore();
  desenharChuva();
}

function atualizarHUD() {
  document.getElementById('vidas-txt').innerText = '❤️'.repeat(vidasGlobais);
  document.getElementById('moedas-txt').innerText = moedasTotais;
  document.getElementById('arma-txt').innerText = player.arma ? `Pistola (${player.municao})` : 'Estilingue';
  const elJet = document.getElementById('jetpack-txt');
  if (elJet) elJet.innerText = `${Math.ceil(player.combustivelJato)}%`;
  document.getElementById('poder-txt').innerText = poderTimer > 0
    ? `Ativo (${Math.ceil(poderTimer / 60)}s)`
    : poderCooldown > 0
      ? `Recarga (${Math.ceil(poderCooldown / 60)}s)`
      : 'Pronto';
  if (moedasTotais > recorde) {
    recorde = moedasTotais;
    localStorage.setItem('rec_pulo', recorde);
  }
  document.getElementById('recorde').innerText = recorde;
}

document.getElementById('recorde').innerText = recorde;
carregarFase(true);
atualizar();


