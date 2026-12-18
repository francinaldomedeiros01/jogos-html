const cvs = document.getElementById('gtaCanvas');
const ctx = cvs.getContext('2d');
const W = cvs.width;
const H = cvs.height;

// Mapas: 'presente' (Cidade Atual) e 'futuro' (Neo-City 2099)
const MAPA_TAM = 24;
const BLOCO = 32;
let mapaAtual = 'presente';
let mapa = [];

const lojaArmasPos = { x: 4.5 * BLOCO, y: 3.5 * BLOCO };
const hospitalPos = { x: 14.5 * BLOCO, y: 3.5 * BLOCO };
const aeroportoPos = { x: 19.5 * BLOCO, y: 18.5 * BLOCO };

const estacoesRadio = ['LOS SANTOS FM', 'VICE CITY POP', 'SYNTHWAVE 2099', 'ROCK LIBERTY'];
const modosCamera = ['1ª Pessoa', '3ª Pessoa', 'Aérea Clássica'];
let estacaoAtual = 0;
let cameraModo = 0;

let dinheiro = 300;
let vida = 100;
let colete = 50;
let estrelas = 0;
let tempoMissao = 75;
let timerMissao = null;
let ativo = true;
let frame = 0;
let recuoArma = 0;
let flashTiro = 0;
let armaEquipada = 'pistola';
let minutosDia = 540;

let chovendo = false;
let timerClima = 900;
let flashRelampago = 0;
const gotasChuva = Array.from({ length: 110 }, () => ({
  x: Math.random() * W,
  y: Math.random() * H,
  vel: 9 + Math.random() * 6,
  comp: 12 + Math.random() * 8
}));

const player = {
  x: 1.5 * BLOCO,
  y: 1.5 * BLOCO,
  ang: 0,
  pitch: 0, // Olhar para cima/baixo para ver helicóptero e rapel
  vel: 0,
  andar: 0,
  dentroVeiculo: null
};

const teclas = { frente: false, tras: false, esq: false, dir: false, olharCima: false, olharBaixo: false };
let veiculos = [];
let viaturas = [];
let policiaisAPe = [];
let soldadosExercito = [];
let helicopteros = [];
let rapelPoliciais = [];
let tanques = [];
let postes = [];
let animais = [];
let pedestres = [];
let notasDinheiro = [];
let particulas = [];
let alvoMissao = { x: 11.5 * BLOCO, y: 11.5 * BLOCO };
const zBuffer = new Float32Array(W);

function gerarMapa(epoca) {
  mapa = [];
  postes = [];
  for (let y = 0; y < MAPA_TAM; y++) {
    const linha = [];
    for (let x = 0; x < MAPA_TAM; x++) {
      if (x === 0 || y === 0 || x === MAPA_TAM - 1 || y === MAPA_TAM - 1) {
        linha.push(10);
      } else if (x >= 18 && y >= 17 && x <= 21 && y <= 21) {
        linha.push(0); // Pista aberta do Aeroporto / Porto Espacial
      } else if (x % 5 === 1 || x % 5 === 2 || y % 5 === 1 || y % 5 === 2) {
        linha.push(0);
        // Adiciona postes nas calçadas das avenidas
        if (x % 5 === 1 && y % 4 === 1) {
          postes.push({ x: (x + 0.15) * BLOCO, y: (y + 0.15) * BLOCO });
        }
      } else if (x === 4 && y === 4) {
        linha.push(2); // Loja de Armas
      } else if (x === 4 && y === 3) {
        linha.push(4);
      } else if (x === 14 && y === 4) {
        linha.push(3); // Hospital
      } else if (x === 14 && y === 3) {
        linha.push(4);
      } else if (x === 14 && y === 14) {
        linha.push(5); // Delegacia
      } else if (x === 14 && y === 13) {
        linha.push(6); // Escada 1º Andar
      } else {
        linha.push(10 + ((x * 3 + y * 5) % 6));
      }
    }
    mapa.push(linha);
  }
}

function mostrarDica(texto, alerta = false) {
  const el = document.getElementById('dica-flutuante');
  if (!el) return;
  el.innerHTML = texto;
  el.className = alerta ? 'hud-interno-topo alerta' : 'hud-interno-topo';
}

function mostrarHistoria(avatar, nome, fala) {
  const box = document.getElementById('caixa-historia');
  if (!box) return;
  document.getElementById('npc-avatar').innerText = avatar;
  document.getElementById('npc-nome').innerText = nome;
  document.getElementById('npc-fala').innerText = fala;
  box.classList.remove('oculto');
  setTimeout(() => box.classList.add('oculto'), 6500);
}

function blocoEhTransitavel(tipo, ehVeiculo = false) {
  if (tipo === 0) return true;
  if (!ehVeiculo && (tipo === 4 || tipo === 6)) return true;
  return false;
}

function colideComParede(x, y, margem = 6.5, ehVeiculo = false) {
  const pontos = [
    [x - margem, y - margem],
    [x + margem, y - margem],
    [x - margem, y + margem],
    [x + margem, y + margem]
  ];
  for (let i = 0; i < pontos.length; i++) {
    const gx = Math.floor(pontos[i][0] / BLOCO);
    const gy = Math.floor(pontos[i][1] / BLOCO);
    if (gx < 0 || gy < 0 || gx >= MAPA_TAM || gy >= MAPA_TAM) return true;
    if (!blocoEhTransitavel(mapa[gy][gx], ehVeiculo)) return true;
  }
  return false;
}

function criarSangue(x, y) {
  for (let i = 0; i < 12; i++) {
    particulas.push({
      x,
      y,
      z: 2,
      vz: 0.4,
      vx: (Math.random() - 0.5) * 1.4,
      vy: (Math.random() - 0.5) * 1.4,
      vida: 32,
      tam: 4,
      cor: mapaAtual === 'futuro' ? '#00e5ff' : '#b71c1c'
    });
  }
}

function criarFogoEFumaca(x, y, zBase = 4) {
  particulas.push({
    x: x + (Math.random() - 0.5) * 8,
    y: y + (Math.random() - 0.5) * 8,
    z: zBase,
    vz: 0.65 + Math.random() * 0.5,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    vida: 26,
    tam: 7,
    cor: Math.random() < 0.6 ? '#ff6d00' : '#424242'
  });
}

function explodirVeiculo(v) {
  if (v.explodido) return;
  v.explodido = true;
  v.pegandoFogo = false;
  v.vel = 0;

  for (let i = 0; i < 28; i++) {
    particulas.push({
      x: v.x,
      y: v.y,
      z: 4,
      vz: 0.8 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 3.5,
      vy: (Math.random() - 0.5) * 3.5,
      vida: 40,
      tam: 9,
      cor: i % 2 === 0 ? '#ffea00' : '#ff3d00'
    });
  }

  if (player.dentroVeiculo === v) {
    player.dentroVeiculo = null;
    aplicarDanoJogador(45);
  } else if (Math.hypot(player.x - v.x, player.y - v.y) < 35) {
    aplicarDanoJogador(30);
  }

  mostrarDica('💥 KABOOM! O veículo explodiu!', true);
}

function aplicarDanoJogador(qtd) {
  if (colete > 0) {
    const abs = Math.min(colete, qtd);
    colete -= abs;
    qtd -= abs;
  }
  vida = Math.max(0, vida - qtd);
  atualizarHUD();
}

function subirEstrela(qtd = 1) {
  estrelas = Math.min(5, estrelas + qtd);
  invocarViatura();
  atualizarHUD();

  // 3 Estrelas: Helicóptero com equipe de rapel
  if (estrelas >= 3 && helicopteros.length === 0) {
    helicopteros.push({
      x: player.x + 110,
      y: player.y + 110,
      z: 48,
      ang: 0,
      vel: 1.4,
      hp: 10,
      cooldownRapel: 120,
      cooldownTiro: 60
    });
    mostrarDica('🚁 3 ESTRELAS: Helicóptero no céu! Olhe para cima (Mouse/PageUp) para ver o rapel!', true);
  }

  // 5 Estrelas: Tanque + Soldados Camuflados
  if (estrelas >= 5 && tanques.length === 0) {
    let tx, ty;
    do {
      tx = (1 + Math.floor(Math.random() * 21) + 0.5) * BLOCO;
      ty = (1 + Math.floor(Math.random() * 21) + 0.5) * BLOCO;
    } while (colideComParede(tx, ty, 8, true) || Math.hypot(tx - player.x, ty - player.y) < 120);

    tanques.push({ x: tx, y: ty, ang: 0, vel: 0.95, hp: 22, cooldownCanhao: 110 });
    for (let i = 0; i < 4; i++) {
      soldadosExercito.push({
        x: tx + (i % 2 === 0 ? -12 : 12),
        y: ty + (i < 2 ? -12 : 12),
        vel: 0.8,
        hp: 4,
        pele: '#e0ac69',
        cooldownTiro: 50
      });
    }
    mostrarDica('🪖 5 ESTRELAS: Tanque de Guerra e Exército Camuflado mobilizados!', true);
  }
}

function iniciarCenario(epoca) {
  mapaAtual = epoca;
  gerarMapa(epoca);

  player.x = epoca === 'futuro' ? 18.5 * BLOCO : 1.5 * BLOCO;
  player.y = epoca === 'futuro' ? 18.5 * BLOCO : 1.5 * BLOCO;
  player.ang = 0;
  player.pitch = 0;
  player.vel = 0;
  player.andar = 0;
  player.dentroVeiculo = null;

  viaturas = [];
  policiaisAPe = [];
  soldadosExercito = [];
  helicopteros = [];
  rapelPoliciais = [];
  tanques = [];
  notasDinheiro = [];
  particulas = [];

  if (epoca === 'presente') {
    veiculos = [
      { x: 2.5 * BLOCO, y: 1.5 * BLOCO, ang: 0, vel: 0, maxVel: 2.2, tipo: 'carro', cor: '#d50000', corEscura: '#7f0000', hp: 8, pegandoFogo: false, timerFogo: 0, explodido: false, nome: 'Esportivo V8' },
      { x: 1.5 * BLOCO, y: 3.2 * BLOCO, ang: Math.PI / 2, vel: 0, maxVel: 2.3, tipo: 'moto_custom', cor: '#ff6d00', corEscura: '#bf360c', hp: 5, pegandoFogo: false, timerFogo: 0, explodido: false, nome: 'Custom Chopper 1200' },
      { x: 6.5 * BLOCO, y: 1.5 * BLOCO, ang: 0, vel: 0, maxVel: 2.6, tipo: 'moto_esportiva', cor: '#00e676', corEscura: '#00701a', hp: 5, pegandoFogo: false, timerFogo: 0, explodido: false, nome: 'Superbike Carenada' },
      { x: 11.5 * BLOCO, y: 6.5 * BLOCO, ang: 0, vel: 0.75, autoDirigir: true, maxVel: 1.6, tipo: 'onibus', cor: '#1e88e5', corEscura: '#0d47a1', hp: 14, pegandoFogo: false, timerFogo: 0, explodido: false, timerParada: 140, nome: 'Ônibus Urbano 402' },
      { x: aeroportoPos.x, y: aeroportoPos.y, ang: -Math.PI / 2, vel: 0, maxVel: 3.0, tipo: 'aviao', cor: '#eceff1', corEscura: '#90a4ae', hp: 20, pegandoFogo: false, timerFogo: 0, explodido: false, passageiros: 6, nome: 'Jato Temporal Chrono-1' }
    ];
    mostrarHistoria('🕶️', 'Big Tony', '"Vá até o Aeroporto (feixe roxo) e entre no Avião para viajar até a cidade do Futuro!"');
  } else {
    veiculos = [
      { x: 17.5 * BLOCO, y: 16.5 * BLOCO, ang: Math.PI, vel: 0, maxVel: 2.9, tipo: 'carro_voador', cor: '#00e5ff', corEscura: '#00838f', hp: 10, pegandoFogo: false, timerFogo: 0, explodido: false, nome: 'HoverCar Cyber-X' },
      { x: 16.5 * BLOCO, y: 18.5 * BLOCO, ang: Math.PI, vel: 0, maxVel: 3.2, tipo: 'moto_voadora', cor: '#e040fb', corEscura: '#6a1b9a', hp: 7, pegandoFogo: false, timerFogo: 0, explodido: false, nome: 'HoverBike Neon' },
      { x: 11.5 * BLOCO, y: 11.5 * BLOCO, ang: 0, vel: 0.85, autoDirigir: true, maxVel: 1.9, tipo: 'onibus', cor: '#00bfa5', corEscura: '#004d40', hp: 16, pegandoFogo: false, timerFogo: 0, explodido: false, timerParada: 140, nome: 'AeroBus 2099' },
      { x: aeroportoPos.x, y: aeroportoPos.y, ang: -Math.PI / 2, vel: 0, maxVel: 3.0, tipo: 'aviao', cor: '#80d8ff', corEscura: '#0277bd', hp: 20, pegandoFogo: false, timerFogo: 0, explodido: false, passageiros: 6, nome: 'Jato de Retorno 2026' }
    ];
    mostrarHistoria('🤖', 'Unidade Nexus-7', '"Bem-vindo a Neo-City 2099! Pilote carros e motos voadoras e cumpra as missões futuristas!"');
  }

  // Popula Pedestres / Robôs e Animais
  pedestres = [];
  animais = [];
  const coresCamisa = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#eceff1'];
  const coresCabelo = ['#212121', '#4e342e', '#fbc02d', '#bf360c'];
  const coresPele = ['#ffcc80', '#f1c27d', '#c68642', '#8d5524'];

  for (let i = 0; i < 24; i++) {
    let px, py;
    do {
      px = (1 + Math.floor(Math.random() * 21) + 0.5) * BLOCO;
      py = (1 + Math.floor(Math.random() * 21) + 0.5) * BLOCO;
    } while (colideComParede(px, py, 6, true));

    pedestres.push({
      x: px,
      y: py,
      z: 0,
      vz: 0,
      vxVoo: 0,
      vyVoo: 0,
      ang: Math.random() * Math.PI * 2,
      vel: 0.34,
      camisa: coresCamisa[i % coresCamisa.length],
      cabelo: coresCabelo[i % coresCabelo.length],
      pele: coresPele[i % coresPele.length],
      ehRobo: epoca === 'futuro',
      estado: 'vivo',
      timerCaido: 0
    });
  }

  // Animais (Cachorros na rua e Pássaros voando)
  for (let a = 0; a < 10; a++) {
    let ax, ay;
    do {
      ax = (1 + Math.floor(Math.random() * 21) + 0.5) * BLOCO;
      ay = (1 + Math.floor(Math.random() * 21) + 0.5) * BLOCO;
    } while (colideComParede(ax, ay, 5, true));

    animais.push({
      x: ax,
      y: ay,
      z: a % 2 === 0 ? 0 : 28,
      ang: Math.random() * Math.PI * 2,
      vel: a % 2 === 0 ? 0.45 : 0.9,
      tipo: a % 2 === 0 ? 'cachorro' : 'passaro',
      cor: a % 4 === 0 ? '#6d4c41' : '#d7ccc8'
    });
  }

  novaMissao();
}

function iniciarPartida() {
  clearInterval(timerMissao);
  dinheiro = 300;
  vida = 100;
  colete = 50;
  estrelas = 0;
  armaEquipada = 'pistola';
  minutosDia = 540;
  cameraModo = 0;
  ativo = true;
  recuoArma = 0;
  flashTiro = 0;
  iniciarCenario('presente');
  atualizarHUD();

  timerMissao = setInterval(() => {
    if (!ativo) return;
    tempoMissao--;
    document.getElementById('tempo-missao').innerText = tempoMissao + 's';
    if (tempoMissao <= 0) {
      subirEstrela(1);
      mostrarDica('⏰ Tempo esgotado! A polícia está atrás de você!', true);
      novaMissao();
    }
  }, 1000);
}

function novaMissao() {
  let mx = 11.5 * BLOCO;
  let my = 11.5 * BLOCO;
  let tentativas = 0;

  do {
    mx = (1 + Math.floor(Math.random() * 21) + 0.5) * BLOCO;
    my = (1 + Math.floor(Math.random() * 21) + 0.5) * BLOCO;
    tentativas++;
  } while (
    tentativas < 100 &&
    (colideComParede(mx, my, 6, true) || Math.hypot(mx - player.x, my - player.y) < 110)
  );

  alvoMissao = { x: mx, y: my };
  tempoMissao = 75;
  const elTempo = document.getElementById('tempo-missao');
  if (elTempo) elTempo.innerText = '75s';
}

function invocarViatura() {
  if (viaturas.length >= Math.min(3, estrelas)) return;
  let px = 1.5 * BLOCO;
  let py = 1.5 * BLOCO;
  let tentativas = 0;

  do {
    px = (1 + Math.floor(Math.random() * 21) + 0.5) * BLOCO;
    py = (1 + Math.floor(Math.random() * 21) + 0.5) * BLOCO;
    tentativas++;
  } while (
    tentativas < 100 &&
    (colideComParede(px, py, 7, true) || Math.hypot(px - player.x, py - player.y) < 130)
  );

  viaturas.push({
    x: px,
    y: py,
    vel: 1.2 + estrelas * 0.12,
    hp: 6,
    pegandoFogo: false,
    timerFogo: 0,
    explodido: false,
    desembarcou: false
  });
}

function desembarcarPoliciais(viatura) {
  if (viatura.desembarcou || viatura.explodido || policiaisAPe.length >= 5) return;
  viatura.desembarcou = true;
  mostrarDica('🚔 Policiais desceram da viatura!', true);

  for (let i = 0; i < 2; i++) {
    const ox = viatura.x + (i === 0 ? -10 : 10);
    const oy = viatura.y + 8;
    if (!colideComParede(ox, oy, 5, false)) {
      policiaisAPe.push({
        x: ox,
        y: oy,
        vel: 0.72,
        hp: 2,
        pele: '#f1c27d',
        hostil: estrelas >= 2,
        cooldownTiro: 55
      });
    }
  }
}

function atropelarOuAtingirPedestre(ped, forcaVoo = 0, angImpacto = 0) {
  if (ped.estado !== 'vivo') return;
  if (forcaVoo > 0) {
    ped.estado = 'voando';
    ped.vz = 5.0 + forcaVoo * 1.5;
    ped.vxVoo = Math.cos(angImpacto) * (forcaVoo * 1.3);
    ped.vyVoo = Math.sin(angImpacto) * (forcaVoo * 1.3);
  } else {
    ped.estado = 'caido';
    ped.timerCaido = 240;
  }
  criarSangue(ped.x, ped.y);
  notasDinheiro.push({ x: ped.x, y: ped.y, valor: 75 + Math.floor(Math.random() * 60) });
  subirEstrela(1);
}

function comprarEquipamentoNaLoja() {
  const distLoja = Math.hypot(player.x - lojaArmasPos.x, player.y - lojaArmasPos.y);
  if (distLoja > 36) return;

  if (colete < 100 && dinheiro >= 150) {
    dinheiro -= 150;
    colete = 100;
    atualizarHUD();
    mostrarDica('🦺 Colete Balístico equipado (100%) por $150!');
    return;
  }

  if (armaEquipada === 'pistola' && dinheiro >= 200) {
    dinheiro -= 200;
    armaEquipada = 'smg';
    atualizarHUD();
    mostrarDica('🔫 Submetralhadora (SMG) comprada por $200!');
  } else if (armaEquipada === 'smg' && dinheiro >= 400) {
    dinheiro -= 400;
    armaEquipada = 'escopeta';
    atualizarHUD();
    mostrarDica('💥 Escopeta de Combate comprada por $400!');
  } else if (armaEquipada === 'escopeta' && dinheiro >= 750) {
    dinheiro -= 750;
    armaEquipada = 'bazuca';
    atualizarHUD();
    mostrarDica('🚀 BAZUCA RPG equipada por $750!');
  } else if (armaEquipada === 'bazuca') {
    mostrarDica('✅ Você já possui o arsenal máximo e colete completo!');
  } else {
    mostrarDica('💰 Loja: Colete $150 | SMG $200 | Escopeta $400 | Bazuca $750', true);
  }
}

function alternarVeiculo() {
  if (!ativo || player.andar > 0) return;

  if (player.dentroVeiculo) {
    const v = player.dentroVeiculo;
    const saidaX = v.x - Math.sin(v.ang) * 14;
    const saidaY = v.y + Math.cos(v.ang) * 14;
    if (!colideComParede(saidaX, saidaY, 5, false)) {
      player.x = saidaX;
      player.y = saidaY;
    }
    player.dentroVeiculo = null;
    mostrarDica('🚶 Você desceu do veículo.');
    return;
  }

  for (let i = 0; i < veiculos.length; i++) {
    const v = veiculos[i];
    if (v.explodido) continue;
    if (Math.hypot(player.x - v.x, player.y - v.y) < 30) {
      // Se entrar no Avião, faz a viagem temporal entre Presente e Futuro!
      if (v.tipo === 'aviao') {
        const destino = mapaAtual === 'presente' ? 'futuro' : 'presente';
        mostrarDica(destino === 'futuro' ? '✈️ Decolando através do Portal Temporal para 2099...' : '✈️ Retornando para a cidade de 2026...');
        setTimeout(() => {
          iniciarCenario(destino);
        }, 1200);
        return;
      }

      v.autoDirigir = false;
      player.dentroVeiculo = v;
      player.ang = v.ang;
      mostrarDica(`🚘 Pilotando: <strong>${v.nome}</strong>! [C] Câmera | [M] Rádio`);
      return;
    }
  }
}

function aplicarDanoVeiculo(v, dano) {
  if (v.explodido) return;
  v.hp -= dano;
  criarFogoEFumaca(v.x, v.y, 4);
  if (v.hp <= 2 && !v.pegandoFogo) {
    v.pegandoFogo = true;
    v.timerFogo = 180;
    mostrarDica('🔥 O veículo pegou fogo e vai explodir!', true);
  }
  if (v.hp <= 0) {
    explodirVeiculo(v);
  }
}

function atirarArma() {
  if (!ativo || player.dentroVeiculo) return;
  recuoArma = armaEquipada === 'bazuca' ? 36 : (armaEquipada === 'escopeta' ? 28 : 16);
  flashTiro = 5;

  // Se atirar perto da polícia, todos os policiais ficam hostis e atiram de volta!
  policiaisAPe.forEach(pol => {
    if (Math.hypot(pol.x - player.x, pol.y - player.y) < 180) {
      pol.hostil = true;
    }
  });

  if (estrelas === 0 && (policiaisAPe.length > 0 || viaturas.length > 0)) {
    subirEstrela(1);
  }

  const dano = armaEquipada === 'bazuca' ? 12 : (armaEquipada === 'escopeta' ? 3 : (armaEquipada === 'smg' ? 2 : 1));
  const abertura = armaEquipada === 'bazuca' ? 0.28 : (armaEquipada === 'escopeta' ? 0.24 : 0.14);

  // 1. Helicóptero (considera olhar para cima / pitch)
  for (let i = helicopteros.length - 1; i >= 0; i--) {
    const heli = helicopteros[i];
    const dx = heli.x - player.x;
    const dy = heli.y - player.y;
    const dist = Math.hypot(dx, dy);
    let diffAng = Math.atan2(dy, dx) - player.ang;
    while (diffAng > Math.PI) diffAng -= Math.PI * 2;
    while (diffAng < -Math.PI) diffAng += Math.PI * 2;

    if (Math.abs(diffAng) < abertura * 1.5 && dist < 320 && player.pitch > 0.12) {
      heli.hp -= dano;
      criarFogoEFumaca(heli.x, heli.y, heli.z);
      if (heli.hp <= 0) {
        explodirVeiculo({ x: heli.x, y: heli.y, explodido: false });
        helicopteros.splice(i, 1);
        dinheiro += 500;
        atualizarHUD();
        mostrarDica('🚁💥 HELICÓPTERO ABATIDO! +$500');
      } else {
        mostrarDica('🎯 Acertou o helicóptero!');
      }
      return;
    }
  }

  // 2. Tanque de Guerra
  for (let i = tanques.length - 1; i >= 0; i--) {
    const tq = tanques[i];
    const dx = tq.x - player.x;
    const dy = tq.y - player.y;
    const dist = Math.hypot(dx, dy);
    let diffAng = Math.atan2(dy, dx) - player.ang;
    while (diffAng > Math.PI) diffAng -= Math.PI * 2;
    while (diffAng < -Math.PI) diffAng += Math.PI * 2;

    if (Math.abs(diffAng) < abertura * 1.3 && dist < 270) {
      tq.hp -= dano;
      criarFogoEFumaca(tq.x, tq.y, 6);
      if (tq.hp <= 0) {
        explodirVeiculo({ x: tq.x, y: tq.y, explodido: false });
        tanques.splice(i, 1);
        dinheiro += 1000;
        atualizarHUD();
        mostrarDica('🪖💥 TANQUE DESTRUÍDO! +$1000');
      }
      return;
    }
  }

  // 3. Soldados Camuflados e Policiais a Pé
  const listasAgentes = [
    { arr: soldadosExercito, premio: 200, msg: '🪖 Soldado neutralizado! +$200' },
    { arr: policiaisAPe, premio: 100, msg: '💥 Oficial neutralizado! +$100' }
  ];

  for (let l = 0; l < listasAgentes.length; l++) {
    const grupo = listasAgentes[l];
    for (let i = grupo.arr.length - 1; i >= 0; i--) {
      const ag = grupo.arr[i];
      const dx = ag.x - player.x;
      const dy = ag.y - player.y;
      const dist = Math.hypot(dx, dy);
      let diffAng = Math.atan2(dy, dx) - player.ang;
      while (diffAng > Math.PI) diffAng -= Math.PI * 2;
      while (diffAng < -Math.PI) diffAng += Math.PI * 2;

      if (Math.abs(diffAng) < abertura && dist < 240) {
        ag.hp -= dano;
        ag.hostil = true;
        criarSangue(ag.x, ag.y);
        if (ag.hp <= 0) {
          grupo.arr.splice(i, 1);
          dinheiro += grupo.premio;
          atualizarHUD();
          mostrarDica(grupo.msg);
        }
        return;
      }
    }
  }

  // 4. Viaturas e Veículos Civis
  const todosVeiculos = [...viaturas, ...veiculos];
  for (let i = 0; i < todosVeiculos.length; i++) {
    const v = todosVeiculos[i];
    if (v.explodido) continue;
    const dx = v.x - player.x;
    const dy = v.y - player.y;
    const dist = Math.hypot(dx, dy);
    let diffAng = Math.atan2(dy, dx) - player.ang;
    while (diffAng > Math.PI) diffAng -= Math.PI * 2;
    while (diffAng < -Math.PI) diffAng += Math.PI * 2;

    if (Math.abs(diffAng) < abertura && dist < 250) {
      aplicarDanoVeiculo(v, dano);
      if (estrelas === 0) subirEstrela(1);
      return;
    }
  }

  // 5. Pedestres / Robôs
  for (let i = 0; i < pedestres.length; i++) {
    const ped = pedestres[i];
    if (ped.estado !== 'vivo') continue;
    const dx = ped.x - player.x;
    const dy = ped.y - player.y;
    const dist = Math.hypot(dx, dy);
    let diffAng = Math.atan2(dy, dx) - player.ang;
    while (diffAng > Math.PI) diffAng -= Math.PI * 2;
    while (diffAng < -Math.PI) diffAng += Math.PI * 2;

    if (Math.abs(diffAng) < abertura && dist < 210) {
      atropelarOuAtingirPedestre(ped, (armaEquipada === 'escopeta' || armaEquipada === 'bazuca') ? 2.2 : 0, player.ang);
      break;
    }
  }
}

cvs.addEventListener('mousedown', e => {
  if (document.pointerLockElement !== cvs) {
    if (cvs.requestPointerLock) cvs.requestPointerLock();
  } else if (e.button === 0) {
    atirarArma();
  }
});

document.addEventListener('mousemove', e => {
  if (document.pointerLockElement === cvs && ativo) {
    player.ang += e.movementX * 0.0026;
    player.pitch = Math.max(-0.45, Math.min(0.65, player.pitch - e.movementY * 0.0022));
    if (player.dentroVeiculo) player.dentroVeiculo.ang = player.ang;
  }
});

document.addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'PageUp', 'PageDown'].includes(e.code)) e.preventDefault();
  if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') teclas.frente = true;
  if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') teclas.tras = true;
  if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') teclas.esq = true;
  if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') teclas.dir = true;
  if (e.code === 'PageUp' || e.key === 'q' || e.key === 'Q') teclas.olharCima = true;
  if (e.code === 'PageDown' || e.key === 'z' || e.key === 'Z') teclas.olharBaixo = true;
  if (e.key === 'e' || e.key === 'E') alternarVeiculo();
  if (e.key === 'b' || e.key === 'B') comprarEquipamentoNaLoja();
  if (e.key === 'm' || e.key === 'M') estacaoAtual = (estacaoAtual + 1) % estacoesRadio.length;
  if (e.key === 'v' || e.key === 'V') chovendo = !chovendo;
  if (e.key === 'c' || e.key === 'C') {
    cameraModo = (cameraModo + 1) % modosCamera.length;
    mostrarDica(`🎥 Câmera: <strong>${modosCamera[cameraModo]}</strong>`);
  }
  if (e.key === 'r' || e.key === 'R') iniciarPartida();
  if (e.code === 'Space') atirarArma();
});

document.addEventListener('keyup', e => {
  if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') teclas.frente = false;
  if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') teclas.tras = false;
  if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') teclas.esq = false;
  if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') teclas.dir = false;
  if (e.code === 'PageUp' || e.key === 'q' || e.key === 'Q') teclas.olharCima = false;
  if (e.code === 'PageDown' || e.key === 'z' || e.key === 'Z') teclas.olharBaixo = false;
});

function atualizarLogica() {
  frame++;
  if (!ativo) return;

  if (frame % 15 === 0) minutosDia = (minutosDia + 1) % 1440;
  if (teclas.olharCima) player.pitch = Math.min(0.65, player.pitch + 0.025);
  if (teclas.olharBaixo) player.pitch = Math.max(-0.45, player.pitch - 0.025);

  timerClima--;
  if (timerClima <= 0) {
    chovendo = !chovendo;
    timerClima = chovendo ? 650 : 1200;
  }

  if (chovendo && Math.random() < 0.004) flashRelampago = 6;
  if (flashRelampago > 0) flashRelampago--;
  if (recuoArma > 0) recuoArma *= 0.78;
  if (flashTiro > 0) flashTiro--;

  // Fogo, explosão e circulação automática do Ônibus
  [...veiculos, ...viaturas].forEach(v => {
    if (v.pegandoFogo && !v.explodido) {
      criarFogoEFumaca(v.x, v.y, 4);
      v.timerFogo--;
      if (v.timerFogo <= 0) explodirVeiculo(v);
    }

    if (v.autoDirigir && !v.explodido && v !== player.dentroVeiculo) {
      if (v.timerParada > 0) {
        v.timerParada--;
        if (v.timerParada === 70 && pedestres.length < 28) {
          // Passageiro desembarcando do ônibus
          pedestres.push({
            x: v.x - Math.sin(v.ang) * 12,
            y: v.y + Math.cos(v.ang) * 12,
            z: 0,
            vz: 0,
            vxVoo: 0,
            vyVoo: 0,
            ang: v.ang + Math.PI / 2,
            vel: 0.34,
            camisa: '#29b6f6',
            cabelo: '#212121',
            pele: '#f1c27d',
            ehRobo: mapaAtual === 'futuro',
            estado: 'vivo',
            timerCaido: 0
          });
        }
      } else {
        const nx = v.x + Math.cos(v.ang) * v.vel;
        const ny = v.y + Math.sin(v.ang) * v.vel;
        if (!colideComParede(nx, ny, 8, true)) {
          v.x = nx;
          v.y = ny;
          if (Math.random() < 0.008) v.timerParada = 120;
        } else {
          v.ang += Math.PI / 2;
        }
      }
    }
  });

  if (player.dentroVeiculo) {
    const v = player.dentroVeiculo;
    const acel = v.tipo.includes('moto') ? 0.09 : 0.068;
    const curva = v.tipo.includes('moto') ? 0.038 : 0.03;

    if (teclas.frente) v.vel = Math.min(v.maxVel, v.vel + acel);
    else if (teclas.tras) v.vel = Math.max(-1.1, v.vel - 0.07);
    else v.vel *= 0.94;

    if (Math.abs(v.vel) > 0.1) {
      const sinal = v.vel > 0 ? 1 : -1;
      if (teclas.esq) v.ang -= curva * sinal;
      if (teclas.dir) v.ang += curva * sinal;
    }

    const nx = v.x + Math.cos(v.ang) * v.vel;
    const ny = v.y + Math.sin(v.ang) * v.vel;
    if (!colideComParede(nx, v.y, 7.5, true)) v.x = nx;
    else v.vel *= -0.35;

    if (!colideComParede(v.x, ny, 7.5, true)) v.y = ny;
    else v.vel *= -0.35;

    player.x = v.x;
    player.y = v.y;
    player.ang = v.ang;
    player.vel = v.vel;
  } else {
    if (teclas.esq) player.ang -= 0.036;
    if (teclas.dir) player.ang += 0.036;

    let passo = 0;
    if (teclas.frente) passo = 0.95;
    if (teclas.tras) passo = -0.65;
    player.vel = passo;

    if (passo !== 0) {
      const nx = player.x + Math.cos(player.ang) * passo;
      const ny = player.y + Math.sin(player.ang) * passo;
      if (!colideComParede(nx, player.y, 6.0, false)) player.x = nx;
      if (!colideComParede(player.x, ny, 6.0, false)) player.y = ny;
    }

    const gx = Math.floor(player.x / BLOCO);
    const gy = Math.floor(player.y / BLOCO);
    const blocoAtual = mapa[gy] ? mapa[gy][gx] : 0;
    player.andar = blocoAtual === 6 ? 1 : 0;
  }

  if (Math.hypot(player.x - lojaArmasPos.x, player.y - lojaArmasPos.y) < 30 && frame % 120 === 0) {
    mostrarDica('🔫 Loja de Armas: Aperte B (Colete $150 | SMG $200 | Escopeta $400 | Bazuca $750)');
  }

  if (Math.hypot(player.x - hospitalPos.x, player.y - hospitalPos.y) < 30 && vida < 100) {
    vida = 100;
    atualizarHUD();
    mostrarDica('🏥 Hospital: Saúde restaurada para 100%!');
  }

  if (Math.hypot(player.x - aeroportoPos.x, player.y - aeroportoPos.y) < 36 && frame % 120 === 0) {
    mostrarDica('✈️ Aeroporto: Aperte E perto do avião para viajar no tempo!');
  }

  for (let i = notasDinheiro.length - 1; i >= 0; i--) {
    const n = notasDinheiro[i];
    if (Math.hypot(player.x - n.x, player.y - n.y) < 16) {
      dinheiro += n.valor;
      notasDinheiro.splice(i, 1);
      atualizarHUD();
      mostrarDica(`💵 Você pegou $${n.valor}!`);
    }
  }

  // Pedestres / Robôs
  for (let i = pedestres.length - 1; i >= 0; i--) {
    const ped = pedestres[i];
    if (ped.estado === 'voando') {
      ped.z += ped.vz;
      ped.vz -= 0.38;
      const nx = ped.x + ped.vxVoo;
      const ny = ped.y + ped.vyVoo;
      if (!colideComParede(nx, ny, 4, true)) {
        ped.x = nx;
        ped.y = ny;
      }
      if (ped.z <= 0) {
        ped.z = 0;
        ped.estado = 'caido';
        ped.timerCaido = 240;
      }
      continue;
    }

    if (ped.estado === 'caido') {
      ped.timerCaido--;
      if (ped.timerCaido <= 0) {
        ped.estado = 'vivo';
        ped.z = 0;
      }
      continue;
    }

    const dist = Math.hypot(player.x - ped.x, player.y - ped.y);
    if (player.dentroVeiculo && dist < 45) {
      ped.ang = Math.atan2(ped.y - player.y, ped.x - player.x);
    } else if (Math.random() < 0.02) {
      ped.ang += (Math.random() - 0.5) * 1.5;
    }

    const nx = ped.x + Math.cos(ped.ang) * ped.vel;
    const ny = ped.y + Math.sin(ped.ang) * ped.vel;
    if (!colideComParede(nx, ny, 5, true)) {
      ped.x = nx;
      ped.y = ny;
    } else {
      ped.ang += Math.PI * 0.75;
    }

    if (player.dentroVeiculo && Math.abs(player.dentroVeiculo.vel) > 0.75 && dist < 13) {
      atropelarOuAtingirPedestre(ped, Math.abs(player.dentroVeiculo.vel) * 1.4, player.dentroVeiculo.ang);
    }
  }

  // Animais
  animais.forEach(an => {
    if (Math.random() < 0.03) an.ang += (Math.random() - 0.5) * 1.6;
    const nx = an.x + Math.cos(an.ang) * an.vel;
    const ny = an.y + Math.sin(an.ang) * an.vel;
    if (an.tipo === 'passaro' || !colideComParede(nx, ny, 4, true)) {
      an.x = Math.max(BLOCO, Math.min((MAPA_TAM - 1) * BLOCO, nx));
      an.y = Math.max(BLOCO, Math.min((MAPA_TAM - 1) * BLOCO, ny));
    } else {
      an.ang += Math.PI * 0.75;
    }
  });

  // Partículas
  for (let i = particulas.length - 1; i >= 0; i--) {
    const pt = particulas[i];
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.z = (pt.z || 0) + (pt.vz || 0);
    pt.vida--;
    if (pt.vida <= 0) particulas.splice(i, 1);
  }

  // Missão
  if (Math.hypot(player.x - alvoMissao.x, player.y - alvoMissao.y) < 24) {
    dinheiro += 400;
    vida = Math.min(100, vida + 25);
    if (estrelas > 0 && Math.random() < 0.5) estrelas--;
    atualizarHUD();
    mostrarDica('💵 Missão concluída! +$400 e +25% Saúde!');
    novaMissao();
  }

  // Viaturas
  viaturas.forEach(via => {
    if (via.explodido) return;
    const distPlayer = Math.hypot(player.x - via.x, player.y - via.y);
    if (distPlayer > 34) {
      const ang = Math.atan2(player.y - via.y, player.x - via.x);
      const nx = via.x + Math.cos(ang) * via.vel;
      const ny = via.y + Math.sin(ang) * via.vel;
      if (!colideComParede(nx, via.y, 7.5, true)) via.x = nx;
      if (!colideComParede(via.x, ny, 7.5, true)) via.y = ny;
    } else {
      desembarcarPoliciais(via);
    }
  });

  // Helicópteros e descida de Rapel
  helicopteros.forEach(heli => {
    const ang = Math.atan2(player.y - heli.y, player.x - heli.x);
    heli.ang = ang;
    const dist = Math.hypot(player.x - heli.x, player.y - heli.y);
    if (dist > 45) {
      heli.x += Math.cos(ang) * heli.vel;
      heli.y += Math.sin(ang) * heli.vel;
    }

    heli.cooldownRapel--;
    if (heli.cooldownRapel <= 0 && dist < 110 && rapelPoliciais.length < 3 && policiaisAPe.length < 6) {
      heli.cooldownRapel = 260;
      rapelPoliciais.push({ x: heli.x, y: heli.y, z: heli.z, velDescida: 0.45 });
    }

    heli.cooldownTiro--;
    if (heli.cooldownTiro <= 0 && dist < 160) {
      heli.cooldownTiro = 70;
      aplicarDanoJogador(5);
      mostrarDica('🚁🔫 O helicóptero atirou em você!', true);
    }
  });

  // Atualiza policiais descendo de rapel pela corda
  for (let i = rapelPoliciais.length - 1; i >= 0; i--) {
    const rp = rapelPoliciais[i];
    rp.z -= rp.velDescida;
    if (rp.z <= 0) {
      policiaisAPe.push({ x: rp.x, y: rp.y, vel: 0.78, hp: 3, pele: '#f1c27d', hostil: true, cooldownTiro: 45 });
      rapelPoliciais.splice(i, 1);
    }
  }

  // Tanque e Soldados Camuflados
  tanques.forEach(tq => {
    const dist = Math.hypot(player.x - tq.x, player.y - tq.y);
    const ang = Math.atan2(player.y - tq.y, player.x - tq.x);
    if (dist > 48) {
      const nx = tq.x + Math.cos(ang) * tq.vel;
      const ny = tq.y + Math.sin(ang) * tq.vel;
      if (!colideComParede(nx, tq.y, 8.5, true)) tq.x = nx;
      if (!colideComParede(tq.x, ny, 8.5, true)) tq.y = ny;
    }

    tq.cooldownCanhao--;
    if (tq.cooldownCanhao <= 0 && dist < 160) {
      tq.cooldownCanhao = 135;
      aplicarDanoJogador(15);
      criarFogoEFumaca(player.x, player.y, 4);
      mostrarDica('🪖💥 DISPARO DE CANHÃO DO TANQUE!', true);
    }
  });

  soldadosExercito.forEach(sol => {
    const dist = Math.hypot(player.x - sol.x, player.y - sol.y);
    const ang = Math.atan2(player.y - sol.y, player.x - sol.x);
    const nx = sol.x + Math.cos(ang) * sol.vel;
    const ny = sol.y + Math.sin(ang) * sol.vel;
    if (!colideComParede(nx, sol.y, 5, false)) sol.x = nx;
    if (!colideComParede(sol.x, ny, 5, false)) sol.y = ny;

    if (dist < 140) {
      sol.cooldownTiro--;
      if (sol.cooldownTiro <= 0) {
        sol.cooldownTiro = 55;
        aplicarDanoJogador(7);
      }
    }
  });

  policiaisAPe.forEach(pol => {
    const dist = Math.hypot(player.x - pol.x, player.y - pol.y);
    const ang = Math.atan2(player.y - pol.y, player.x - pol.x);
    const nx = pol.x + Math.cos(ang) * pol.vel;
    const ny = pol.y + Math.sin(ang) * pol.vel;
    if (!colideComParede(nx, pol.y, 5, false)) pol.x = nx;
    if (!colideComParede(pol.x, ny, 5, false)) pol.y = ny;

    if ((pol.hostil || estrelas >= 2) && dist < 130) {
      pol.cooldownTiro--;
      if (pol.cooldownTiro <= 0) {
        pol.cooldownTiro = 70;
        aplicarDanoJogador(6);
        mostrarDica('🔫 Os policiais estão atirando em você!', true);
      }
    }

    if (dist < 14 && player.andar === 0) aplicarDanoJogador(0.5);
  });

  if (vida <= 0) {
    vida = 0;
    ativo = false;
    atualizarHUD();
    if (document.exitPointerLock) document.exitPointerLock();
    mostrarDica(`🚔 FIM DE JOGO! Dinheiro: $${dinheiro} — Aperte R para reiniciar`, true);
  }
}

// ==========================================
// RENDERIZAÇÃO DE MODELOS REALISTAS E FUTURO
// ==========================================
function desenharCarroRealista(x, y, escala, cor, corEscura, ehPolicia, explodido = false, voador = false) {
  const flutuacao = voador ? Math.sin(frame * 0.14) * (escala * 0.08) + escala * 0.14 : 0;
  const cw = escala * 0.96;
  const ch = escala * 0.36;
  const cy = y + escala * 0.06 - flutuacao;

  ctx.fillStyle = voador ? 'rgba(0, 229, 255, 0.35)' : 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.ellipse(x, y + escala * 0.42, cw * 0.52, ch * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();

  if (!voador) {
    [x - cw * 0.35, x + cw * 0.35].forEach(rx => {
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.roundRect(rx - cw * 0.09, cy + ch * 0.55, cw * 0.18, ch * 0.52, 4);
      ctx.fill();
    });
  } else {
    // Propulsores neon azuis para carro voador
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.ellipse(x - cw * 0.32, cy + ch * 0.85, cw * 0.12, ch * 0.12, 0, 0, Math.PI * 2);
    ctx.ellipse(x + cw * 0.32, cy + ch * 0.85, cw * 0.12, ch * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = explodido ? '#1c1c1c' : cor;
  ctx.beginPath();
  ctx.roundRect(x - cw / 2, cy, cw, ch * 0.82, 9);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x - cw * 0.38, cy + 2);
  ctx.quadraticCurveTo(x - cw * 0.25, cy - ch * 0.62, x - cw * 0.18, cy - ch * 0.62);
  ctx.lineTo(x + cw * 0.18, cy - ch * 0.62);
  ctx.quadraticCurveTo(x + cw * 0.25, cy - ch * 0.62, x + cw * 0.38, cy + 2);
  ctx.closePath();
  ctx.fill();

  if (!explodido) {
    ctx.fillStyle = voador ? '#80d8ff' : '#102027';
    ctx.beginPath();
    ctx.roundRect(x - cw * 0.28, cy - ch * 0.45, cw * 0.56, ch * 0.42, 4);
    ctx.fill();

    ctx.fillStyle = voador ? '#00e5ff' : '#fffde7';
    ctx.beginPath();
    ctx.ellipse(x - cw * 0.36, cy + ch * 0.32, cw * 0.08, ch * 0.11, 0, 0, Math.PI * 2);
    ctx.ellipse(x + cw * 0.36, cy + ch * 0.32, cw * 0.08, ch * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (ehPolicia && !explodido) {
    const pisca = frame % 12 < 6;
    ctx.fillStyle = pisca ? '#ff1744' : '#00e5ff';
    ctx.fillRect(x - cw * 0.18, cy - ch * 0.74, cw * 0.36, ch * 0.14);
  }
}

function desenharOnibus3D(x, y, escala, cor, explodido = false) {
  const bw = escala * 1.05;
  const bh = escala * 0.72;
  const by = y - escala * 0.28;

  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.ellipse(x, by + bh + 3, bw * 0.55, bh * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = explodido ? '#1c1c1c' : cor;
  ctx.beginPath();
  ctx.roundRect(x - bw / 2, by, bw, bh, 8);
  ctx.fill();

  if (!explodido) {
    // Letreiro luminoso
    ctx.fillStyle = '#111';
    ctx.fillRect(x - bw * 0.36, by + bh * 0.06, bw * 0.72, bh * 0.11);
    ctx.fillStyle = '#ffea00';
    ctx.font = `bold ${Math.max(6, Math.floor(escala * 0.05))}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(mapaAtual === 'futuro' ? 'AEROBUS 2099' : 'CENTRO / AEROPORTO', x, by + bh * 0.14);

    // Para-brisa amplo
    ctx.fillStyle = '#102027';
    ctx.beginPath();
    ctx.roundRect(x - bw * 0.42, by + bh * 0.22, bw * 0.84, bh * 0.36, 4);
    ctx.fill();
  }
}

function desenharAviao3D(x, y, escala, cor) {
  const aw = escala * 2.1;
  const ah = escala * 0.65;
  const ay = y - escala * 0.15;

  // Asas principais
  ctx.fillStyle = '#b0bec5';
  ctx.beginPath();
  ctx.moveTo(x - aw * 0.5, ay + ah * 0.35);
  ctx.lineTo(x + aw * 0.5, ay + ah * 0.35);
  ctx.lineTo(x + aw * 0.35, ay + ah * 0.48);
  ctx.lineTo(x - aw * 0.35, ay + ah * 0.48);
  ctx.closePath();
  ctx.fill();

  // Fuselagem cilíndrica
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.ellipse(x, ay + ah * 0.25, aw * 0.22, ah * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cabine dos pilotos com vidro fumê
  ctx.fillStyle = '#0d1b2a';
  ctx.beginPath();
  ctx.ellipse(x, ay + ah * 0.14, aw * 0.12, ah * 0.18, 0, Math.PI, 0);
  ctx.fill();

  // Janelinhas iluminadas dos passageiros nas asas/fuselagem
  ctx.fillStyle = '#fff9c4';
  for (let j = -3; j <= 3; j++) {
    ctx.beginPath();
    ctx.arc(x + j * (aw * 0.04), ay + ah * 0.25, Math.max(1.5, escala * 0.015), 0, Math.PI * 2);
    ctx.fill();
  }

  // Cauda vertical (leme) e turbinas sob as asas
  ctx.fillStyle = mapaAtual === 'futuro' ? '#00e5ff' : '#d50000';
  ctx.beginPath();
  ctx.moveTo(x - aw * 0.03, ay - ah * 0.15);
  ctx.lineTo(x + aw * 0.03, ay - ah * 0.15);
  ctx.lineTo(x + aw * 0.05, ay - ah * 0.48);
  ctx.lineTo(x - aw * 0.05, ay - ah * 0.48);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#37474f';
  ctx.beginPath();
  ctx.arc(x - aw * 0.24, ay + ah * 0.44, ah * 0.14, 0, Math.PI * 2);
  ctx.arc(x + aw * 0.24, ay + ah * 0.44, ah * 0.14, 0, Math.PI * 2);
  ctx.fill();
}

// Motos: Custom (Guidão Alto/Chopper), Esportiva Carenada e Moto Voadora (2099)
function desenharMotoRealista(x, y, escala, cor, tipoMoto = 'moto_esportiva', explodido = false) {
  const voadora = tipoMoto === 'moto_voadora';
  const custom = tipoMoto === 'moto_custom';
  const flutuacao = voadora ? Math.sin(frame * 0.18) * (escala * 0.08) + escala * 0.15 : 0;
  const mw = escala * 0.42;
  const mh = escala * 0.42;
  const my = y + escala * 0.05 - flutuacao;

  ctx.fillStyle = voadora ? 'rgba(0, 229, 255, 0.35)' : 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(x, y + escala * 0.43, mw * 0.58, mh * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  if (!voadora) {
    // Pneu largo com aro cromado
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.roundRect(x - mw * 0.22, my + mh * 0.4, mw * 0.44, mh * 0.6, 8);
    ctx.fill();
  } else {
    // Turbina antigravidade inferior
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.ellipse(x, my + mh * 0.62, mw * 0.36, mh * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (custom) {
    // Moto Custom: Garfo longo cromado + Guidão alto (Ape Hanger) + Farol redondo
    ctx.strokeStyle = '#cfd8dc';
    ctx.lineWidth = Math.max(2, escala * 0.022);
    ctx.beginPath();
    ctx.moveTo(x - mw * 0.24, my + mh * 0.55);
    ctx.lineTo(x - mw * 0.16, my - mh * 0.15);
    ctx.moveTo(x + mw * 0.24, my + mh * 0.55);
    ctx.lineTo(x + mw * 0.16, my - mh * 0.15);
    // Guidão alto em U
    ctx.moveTo(x - mw * 0.16, my - mh * 0.15);
    ctx.lineTo(x - mw * 0.68, my - mh * 0.48);
    ctx.moveTo(x + mw * 0.16, my - mh * 0.15);
    ctx.lineTo(x + mw * 0.68, my - mh * 0.48);
    ctx.stroke();

    // Tanque gota metálico
    ctx.fillStyle = explodido ? '#1c1c1c' : cor;
    ctx.beginPath();
    ctx.ellipse(x, my + mh * 0.12, mw * 0.34, mh * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Farol redondo clássico
    ctx.fillStyle = explodido ? '#222' : '#fff9c4';
    ctx.beginPath();
    ctx.arc(x, my + mh * 0.22, mw * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Esportiva Carenada / Futurista Aerodinâmica
    ctx.fillStyle = explodido ? '#1c1c1c' : cor;
    ctx.beginPath();
    ctx.moveTo(x - mw * 0.52, my + mh * 0.46);
    ctx.quadraticCurveTo(x - mw * 0.42, my - mh * 0.18, x, my - mh * 0.22);
    ctx.quadraticCurveTo(x + mw * 0.42, my - mh * 0.18, x + mw * 0.52, my + mh * 0.46);
    ctx.closePath();
    ctx.fill();

    // Bolha aerodinâmica fumê
    ctx.fillStyle = '#0d1b2a';
    ctx.beginPath();
    ctx.ellipse(x, my - mh * 0.12, mw * 0.26, mh * 0.2, 0, Math.PI, 0);
    ctx.fill();

    // Semiguidões esportivos baixos
    ctx.strokeStyle = '#90a4ae';
    ctx.lineWidth = Math.max(2, escala * 0.018);
    ctx.beginPath();
    ctx.moveTo(x - mw * 0.58, my + mh * 0.02);
    ctx.lineTo(x - mw * 0.22, my - mh * 0.06);
    ctx.moveTo(x + mw * 0.58, my + mh * 0.02);
    ctx.lineTo(x + mw * 0.22, my - mh * 0.06);
    ctx.stroke();

    // Faróis duplos agressivos em LED
    if (!explodido) {
      ctx.fillStyle = voadora ? '#00e5ff' : '#e1f5fe';
      ctx.beginPath();
      ctx.ellipse(x - mw * 0.2, my + mh * 0.22, mw * 0.12, mh * 0.07, -0.2, 0, Math.PI * 2);
      ctx.ellipse(x + mw * 0.2, my + mh * 0.22, mw * 0.12, mh * 0.07, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Helicóptero da Polícia (3+ estrelas)
function desenharHelicoptero3D(x, y, escala, zAltura) {
  const hy = y - zAltura * (escala * 0.032);
  const hw = escala * 1.15;
  const hh = escala * 0.42;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + escala * 0.36, hw * 0.48, hh * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  const gradLuz = ctx.createLinearGradient(x, hy + hh * 0.4, x, y + escala * 0.36);
  gradLuz.addColorStop(0, 'rgba(255, 255, 224, 0.32)');
  gradLuz.addColorStop(1, 'rgba(255, 255, 224, 0.02)');
  ctx.fillStyle = gradLuz;
  ctx.beginPath();
  ctx.moveTo(x - hw * 0.12, hy + hh * 0.4);
  ctx.lineTo(x - hw * 0.55, y + escala * 0.36);
  ctx.lineTo(x + hw * 0.55, y + escala * 0.36);
  ctx.lineTo(x + hw * 0.12, hy + hh * 0.4);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#cfd8dc';
  ctx.lineWidth = Math.max(2, escala * 0.02);
  ctx.beginPath();
  ctx.moveTo(x - hw * 0.3, hy + hh * 0.65);
  ctx.lineTo(x + hw * 0.3, hy + hh * 0.65);
  ctx.stroke();

  ctx.fillStyle = '#0d47a1';
  ctx.beginPath();
  ctx.ellipse(x, hy + hh * 0.1, hw * 0.38, hh * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - hw * 0.32, hy + hh * 0.08, hw * 0.64, hh * 0.14);

  ctx.fillStyle = '#102027';
  ctx.beginPath();
  ctx.ellipse(x, hy + hh * 0.02, hw * 0.25, hh * 0.28, 0, Math.PI, 0);
  ctx.fill();

  const larguraPas = Math.abs(Math.cos(frame * 0.55)) * hw * 0.95;
  ctx.strokeStyle = '#eceff1';
  ctx.lineWidth = Math.max(2, escala * 0.022);
  ctx.beginPath();
  ctx.moveTo(x - larguraPas, hy - hh * 0.48);
  ctx.lineTo(x + larguraPas, hy - hh * 0.48);
  ctx.stroke();
}

// Tanque de Guerra Blindado (5 estrelas)
function desenharTanque3D(x, y, escala) {
  const tw = escala * 1.12;
  const th = escala * 0.46;
  const ty = y + escala * 0.04;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.beginPath();
  ctx.ellipse(x, ty + th + 3, tw * 0.56, th * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1b1e1b';
  ctx.beginPath();
  ctx.roundRect(x - tw * 0.52, ty + th * 0.45, tw * 1.04, th * 0.55, 10);
  ctx.fill();

  ctx.fillStyle = '#3b5323';
  ctx.beginPath();
  ctx.roundRect(x - tw * 0.46, ty + th * 0.05, tw * 0.92, th * 0.48, 6);
  ctx.fill();

  ctx.fillStyle = '#4b662c';
  ctx.beginPath();
  ctx.roundRect(x - tw * 0.28, ty - th * 0.38, tw * 0.56, th * 0.45, 8);
  ctx.fill();

  ctx.fillStyle = '#1f2b12';
  ctx.beginPath();
  ctx.roundRect(x - tw * 0.06, ty - th * 0.22, tw * 0.12, th * 0.42, 3);
  ctx.fill();
}

// Animais: Cachorros na rua e Pássaros voando
function desenharAnimal3D(x, y, escala, an) {
  if (an.tipo === 'passaro') {
    const py = y - an.z * (escala * 0.03);
    const baterAsa = Math.sin(frame * 0.35 + an.x) * (escala * 0.08);
    ctx.strokeStyle = '#eceff1';
    ctx.lineWidth = Math.max(2, escala * 0.016);
    ctx.beginPath();
    ctx.moveTo(x - escala * 0.14, py + baterAsa);
    ctx.quadraticCurveTo(x - escala * 0.06, py - escala * 0.06, x, py);
    ctx.quadraticCurveTo(x + escala * 0.06, py - escala * 0.06, x + escala * 0.14, py + baterAsa);
    ctx.stroke();
    return;
  }

  // Cachorro caminhando na calçada/rua
  const dw = escala * 0.24;
  const dh = escala * 0.18;
  const dy = y + escala * 0.26;
  const passo = Math.sin(frame * 0.3 + an.x) * (dh * 0.15);

  ctx.fillStyle = an.cor;
  ctx.beginPath();
  ctx.roundRect(x - dw * 0.45, dy, dw * 0.9, dh * 0.55, 5);
  ctx.fill();

  // Patas
  ctx.fillRect(x - dw * 0.38, dy + dh * 0.5 + passo, dw * 0.14, dh * 0.45);
  ctx.fillRect(x + dw * 0.24, dy + dh * 0.5 - passo, dw * 0.14, dh * 0.45);

  // Cabeça e orelhas caídas
  ctx.beginPath();
  ctx.arc(x + dw * 0.42, dy - dh * 0.05, dh * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3e2723';
  ctx.beginPath();
  ctx.ellipse(x + dw * 0.34, dy + dh * 0.04, dh * 0.12, dh * 0.24, 0.2, 0, Math.PI * 2);
  ctx.fill();
}

// Postes com Luminárias e Fios Elétricos Conectados
function desenharPosteComFios3D(x, y, escala, proxTelaX, proxBaseY, proxEscala) {
  const pw = Math.max(2.5, escala * 0.045);
  const ph = escala * 1.15;
  const topoY = y + escala * 0.42 - ph;

  ctx.fillStyle = mapaAtual === 'futuro' ? '#00acc1' : '#546e7a';
  ctx.fillRect(x - pw / 2, topoY, pw, ph);

  ctx.fillRect(x - pw / 2, topoY, escala * 0.16, pw * 0.8);
  ctx.fillStyle = mapaAtual === 'futuro' ? '#00e5ff' : '#fff59d';
  ctx.beginPath();
  ctx.arc(x + escala * 0.15, topoY + pw * 0.8, Math.max(2, escala * 0.03), 0, Math.PI * 2);
  ctx.fill();

  // Só desenha o fio se ambos os postes estiverem visíveis dentro do canvas e próximos
  if (
    proxTelaX !== null &&
    x >= -50 && x <= W + 50 &&
    proxTelaX >= -50 && proxTelaX <= W + 50 &&
    Math.abs(proxTelaX - x) < 260
  ) {
    const proxTopoY = proxBaseY + proxEscala * 0.42 - proxEscala * 1.15;
    const meioX = (x + proxTelaX) / 2;
    const meioY = Math.max(topoY, proxTopoY) + Math.min(escala, proxEscala) * 0.14;

    ctx.strokeStyle = mapaAtual === 'futuro' ? 'rgba(0, 229, 255, 0.45)' : 'rgba(20, 24, 30, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, topoY + 4);
    ctx.quadraticCurveTo(meioX, meioY, proxTelaX, proxTopoY + 4);
    ctx.stroke();
  }
}

// Personagens, Robôs (2099), Policiais e Soldados Camuflados com Rosto Detalhado
function desenharPessoaRealista(x, y, escala, ped, tipoAgente = 'civil', armaNaMao = null) {
  const pw = escala * 0.26;
  const ph = escala * 0.55;
  const ehRobo = tipoAgente === 'civil' && ped.ehRobo;

  if (tipoAgente === 'civil' && ped.estado === 'voando') {
    const pyVoo = y - ped.z * (escala * 0.045);
    ctx.save();
    ctx.translate(x, pyVoo);
    ctx.rotate(frame * 0.28);
    ctx.fillStyle = ehRobo ? '#80deea' : ped.camisa;
    ctx.beginPath();
    ctx.roundRect(-pw * 0.4, -ph * 0.25, pw * 0.8, ph * 0.45, 5);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (tipoAgente === 'civil' && ped.estado === 'caido') {
    const chaoY = y + ph * 0.85;
    ctx.fillStyle = ehRobo ? 'rgba(0, 229, 255, 0.55)' : 'rgba(183, 28, 28, 0.75)';
    ctx.beginPath();
    ctx.ellipse(x, chaoY + 3, pw * 1.4, ph * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ehRobo ? '#b0bec5' : ped.camisa;
    ctx.beginPath();
    ctx.roundRect(x - ph * 0.3, chaoY - pw * 0.45, ph * 0.45, pw * 0.5, 5);
    ctx.fill();
    return;
  }

  const py = y - escala * 0.06;
  const movendo = ped.vel !== 0;
  const passo = movendo ? Math.sin(frame * 0.22 + ped.x) * (ph * 0.08) : 0;
  const tomPele = ehRobo ? '#cfd8dc' : (ped.pele || '#ffcc80');

  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(x, py + ph, pw * 0.65, ph * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();

  const corCalca = ehRobo ? '#546e7a' : (tipoAgente === 'policia' ? '#0d47a1' : (tipoAgente === 'exercito' ? '#3b5323' : '#1c2633'));
  ctx.fillStyle = corCalca;
  ctx.beginPath();
  ctx.roundRect(x - pw * 0.34, py + ph * 0.56 + passo, pw * 0.28, ph * 0.4, 4);
  ctx.roundRect(x + pw * 0.06, py + ph * 0.56 - passo, pw * 0.28, ph * 0.4, 4);
  ctx.fill();

  const corTorso = ehRobo ? '#90a4ae' : (tipoAgente === 'policia' ? '#1565c0' : (tipoAgente === 'exercito' ? '#4b662c' : ped.camisa));
  ctx.fillStyle = corTorso;
  ctx.beginPath();
  ctx.roundRect(x - pw * 0.44, py + ph * 0.24, pw * 0.88, ph * 0.35, 6);
  ctx.fill();

  if (ehRobo) {
    // Núcleo energético azul neon no peito do robô
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.arc(x, py + ph * 0.38, pw * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (tipoAgente === 'exercito') {
    ctx.fillStyle = '#263616';
    ctx.beginPath();
    ctx.arc(x - pw * 0.18, py + ph * 0.36, pw * 0.13, 0, Math.PI * 2);
    ctx.arc(x + pw * 0.16, py + ph * 0.46, pw * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (tipoAgente === 'policia') {
    ctx.fillStyle = '#ffd600';
    ctx.beginPath();
    ctx.arc(x + pw * 0.16, py + ph * 0.34, pw * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = corTorso;
  ctx.beginPath();
  ctx.roundRect(x - pw * 0.58, py + ph * 0.26 - passo, pw * 0.16, ph * 0.22, 4);
  ctx.roundRect(x + pw * 0.42, py + ph * 0.26 + passo, pw * 0.16, ph * 0.22, 4);
  ctx.fill();

  ctx.fillStyle = tomPele;
  ctx.beginPath();
  ctx.arc(x - pw * 0.5, py + ph * 0.5 - passo, pw * 0.08, 0, Math.PI * 2);
  ctx.arc(x + pw * 0.5, py + ph * 0.5 + passo, pw * 0.08, 0, Math.PI * 2);
  ctx.fill();

  if (tipoAgente === 'policia' || tipoAgente === 'exercito' || armaNaMao) {
    ctx.fillStyle = '#1c1c1c';
    const compArma = (armaNaMao === 'bazuca' || tipoAgente === 'exercito') ? pw * 0.62 : pw * 0.34;
    ctx.beginPath();
    ctx.roundRect(x + pw * 0.35, py + ph * 0.42, compArma, ph * 0.08, 2);
    ctx.fill();
  }

  // Cabeça e Rosto Detalhado
  const rCabeca = pw * 0.35;
  const cyCabeca = py + ph * 0.13;
  ctx.fillStyle = tomPele;
  ctx.beginPath();
  ctx.ellipse(x, cyCabeca, rCabeca * 0.92, rCabeca * 1.08, 0, 0, Math.PI * 2);
  ctx.fill();

  if (ehRobo) {
    // Visor cibernético azul brilhante
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.roundRect(x - rCabeca * 0.65, cyCabeca - rCabeca * 0.18, rCabeca * 1.3, rCabeca * 0.28, 3);
    ctx.fill();
  } else if (escala > 26) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x - rCabeca * 0.35, cyCabeca - rCabeca * 0.04, rCabeca * 0.18, rCabeca * 0.11, 0, 0, Math.PI * 2);
    ctx.ellipse(x + rCabeca * 0.35, cyCabeca - rCabeca * 0.04, rCabeca * 0.18, rCabeca * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1b1b1b';
    ctx.beginPath();
    ctx.arc(x - rCabeca * 0.35, cyCabeca - rCabeca * 0.04, rCabeca * 0.08, 0, Math.PI * 2);
    ctx.arc(x + rCabeca * 0.35, cyCabeca - rCabeca * 0.04, rCabeca * 0.08, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#6d4c41';
    ctx.beginPath();
    ctx.moveTo(x - rCabeca * 0.22, cyCabeca + rCabeca * 0.5);
    ctx.quadraticCurveTo(x, cyCabeca + rCabeca * 0.58, x + rCabeca * 0.22, cyCabeca + rCabeca * 0.5);
    ctx.stroke();
  }

  if (tipoAgente === 'policia') {
    ctx.fillStyle = '#0d47a1';
    ctx.beginPath();
    ctx.ellipse(x, py + ph * 0.06, rCabeca * 1.15, rCabeca * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (tipoAgente === 'exercito') {
    ctx.fillStyle = '#3b5323';
    ctx.beginPath();
    ctx.arc(x, py + ph * 0.1, rCabeca * 1.12, Math.PI, 0);
    ctx.fill();
  } else if (!ehRobo) {
    ctx.fillStyle = ped.cabelo;
    ctx.beginPath();
    ctx.arc(x, py + ph * 0.1, rCabeca * 1.04, Math.PI, 0);
    ctx.fill();
  }
}

// Céu com Vibe Azul Claro Futurista (2099) ou Dia/Noite/Chuva (Presente)
function desenharCeuSolLuaERelogio(horizonteY) {
  const hora = Math.floor(minutosDia / 60);
  const min = minutosDia % 60;
  const ehDia = hora >= 6 && hora < 18;
  const gradCeu = ctx.createLinearGradient(0, 0, 0, horizonteY);

  if (mapaAtual === 'futuro') {
    // Vibe Azul Claro Futurista
    gradCeu.addColorStop(0, '#0288d1');
    gradCeu.addColorStop(0.55, '#4fc3f7');
    gradCeu.addColorStop(1, '#e1f5fe');
  } else if (flashRelampago > 0) {
    gradCeu.addColorStop(0, '#cfd8dc');
    gradCeu.addColorStop(1, '#ffffff');
  } else if (chovendo) {
    gradCeu.addColorStop(0, '#101820');
    gradCeu.addColorStop(1, '#2c3e50');
  } else if (ehDia) {
    gradCeu.addColorStop(0, '#0277bd');
    gradCeu.addColorStop(1, '#81d4fa');
  } else {
    gradCeu.addColorStop(0, '#050811');
    gradCeu.addColorStop(1, '#1a2639');
  }

  ctx.fillStyle = gradCeu;
  ctx.fillRect(0, 0, W, horizonteY);

  // Sol ou Lua ancorados no ângulo real do mundo (acompanham também o olhar para cima!)
  if (!chovendo || mapaAtual === 'futuro') {
    const FOV = Math.PI / 3;
    const progressoAstro = ehDia ? ((minutosDia - 360) / 720) : (((minutosDia + 360) % 1440) / 720);
    const anguloMundoAstro = -Math.PI * 0.8 + progressoAstro * Math.PI * 0.6;
    const astroY = (horizonteY - 90) - Math.sin(progressoAstro * Math.PI) * 85;
    let diffAng = anguloMundoAstro - player.ang;
    while (diffAng > Math.PI) diffAng -= Math.PI * 2;
    while (diffAng < -Math.PI) diffAng += Math.PI * 2;

    if (Math.abs(diffAng) < FOV * 0.7) {
      const astroX = (0.5 + diffAng / FOV) * W;
      ctx.save();
      ctx.shadowColor = mapaAtual === 'futuro' ? '#80d8ff' : '#ffd600';
      ctx.shadowBlur = 26;
      ctx.fillStyle = mapaAtual === 'futuro' ? '#e1f5fe' : '#ffea00';
      ctx.beginPath();
      ctx.arc(astroX, astroY, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const strHora = `${String(hora).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
  const etiquetaMapa = mapaAtual === 'futuro' ? '2099' : '2026';
  ctx.fillStyle = 'rgba(10, 14, 22, 0.78)';
  ctx.beginPath();
  ctx.roundRect(W - 295, 44, 150, 24, 6);
  ctx.fill();

  ctx.fillStyle = mapaAtual === 'futuro' ? '#4fc3f7' : '#ffea00';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${etiquetaMapa} | ${strHora} | 🦺${Math.ceil(colete)}%`, W - 220, 60);
}

function desenharPistaRealista(horizonteY) {
  const gradAsfalto = ctx.createLinearGradient(0, horizonteY, 0, H);
  if (mapaAtual === 'futuro') {
    gradAsfalto.addColorStop(0, '#01579b');
    gradAsfalto.addColorStop(1, '#0277bd');
  } else if (chovendo) {
    gradAsfalto.addColorStop(0, '#0d1117');
    gradAsfalto.addColorStop(1, '#1b2430');
  } else {
    gradAsfalto.addColorStop(0, '#181c24');
    gradAsfalto.addColorStop(1, '#2a313d');
  }

  ctx.fillStyle = gradAsfalto;
  ctx.fillRect(0, horizonteY, W, H - horizonteY);

  const deslocamentoPista = (player.x * Math.cos(player.ang) + player.y * Math.sin(player.ang)) * 0.25;
  for (let i = 1; i <= 14; i++) {
    const t = i / 14;
    const yFaixa = horizonteY + Math.pow(t, 1.55) * (H - horizonteY);
    const largFaixa = 2 + t * 10;
    const altFaixa = 3 + t * 18;
    const ciclo = ((i * 25 + deslocamentoPista) % 50) / 50;

    if (ciclo < 0.55) {
      ctx.fillStyle = mapaAtual === 'futuro' ? 'rgba(0, 229, 255, 0.85)' : 'rgba(255, 214, 0, 0.82)';
      ctx.fillRect(W / 2 - largFaixa / 2, yFaixa, largFaixa, altFaixa);
    }
  }
}

function desenharChuva() {
  if (!chovendo || mapaAtual === 'futuro') return;
  ctx.save();
  ctx.strokeStyle = 'rgba(179, 229, 252, 0.45)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();

  for (let i = 0; i < gotasChuva.length; i++) {
    const g = gotasChuva[i];
    g.x -= 2.2;
    g.y += g.vel;
    if (g.y > H) {
      g.y = -15;
      g.x = Math.random() * (W + 100);
    }
    if (g.x < 0) g.x += W;
    ctx.moveTo(g.x, g.y);
    ctx.lineTo(g.x - 3, g.y + g.comp);
  }

  ctx.stroke();
  ctx.restore();
}

function desenharEstrelasBrilhantes() {
  const startX = W - 275;
  const startY = 24;
  ctx.save();

  for (let i = 0; i < 5; i++) {
    const sx = startX + i * 23;
    const ativa = i < estrelas;
    ctx.save();
    ctx.translate(sx, startY);
    ctx.fillStyle = ativa ? ((frame % 16 < 8) ? '#ffea00' : '#ffffff') : 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();

    for (let p = 0; p < 5; p++) {
      const angExt = (p * 4 * Math.PI) / 5 - Math.PI / 2;
      const angInt = angExt + (2 * Math.PI) / 5;
      ctx.lineTo(Math.cos(angExt) * 8.5, Math.sin(angExt) * 8.5);
      ctx.lineTo(Math.cos(angInt) * 3.8, Math.sin(angInt) * 3.8);
    }

    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function desenharEquipamentoECameraHUD() {
  const nomesArmas = { pistola: 'PISTOLA 9MM', smg: 'SMG MP5', escopeta: 'ESCOPETA 12', bazuca: 'BAZUCA RPG' };
  const bx = W - 190;
  const by = H - 72;

  ctx.save();
  ctx.fillStyle = 'rgba(12, 16, 24, 0.82)';
  ctx.strokeStyle = '#37474f';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, 175, 58, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = armaEquipada === 'bazuca' ? '#556b2f' : '#cfd8dc';
  ctx.fillRect(bx + 14, by + 20, armaEquipada === 'bazuca' ? 44 : 30, 9);

  ctx.fillStyle = '#00e676';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(nomesArmas[armaEquipada], bx + 66, by + 24);

  ctx.fillStyle = '#80d8ff';
  ctx.font = '10px monospace';
  ctx.fillText(`🎥 ${modosCamera[cameraModo]} [C]`, bx + 66, by + 42);
  ctx.restore();
}
function renderizarVisaoAerea() {
  ctx.fillStyle = mapaAtual === 'futuro' ? '#013a63' : '#1c222b';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(1.65, 1.65);
  ctx.rotate(-player.ang - Math.PI / 2);
  ctx.translate(-player.x, -player.y);

  for (let y = 0; y < MAPA_TAM; y++) {
    for (let x = 0; x < MAPA_TAM; x++) {
      const b = mapa[y][x];
      if (b === 0) {
        ctx.fillStyle = mapaAtual === 'futuro' ? '#01579b' : '#263238';
        ctx.fillRect(x * BLOCO, y * BLOCO, BLOCO, BLOCO);
      } else if (b === 4 || b === 6) {
        ctx.fillStyle = b === 6 ? '#ffb300' : '#455a64';
        ctx.fillRect(x * BLOCO, y * BLOCO, BLOCO, BLOCO);
      } else {
        ctx.fillStyle = mapaAtual === 'futuro' ? '#0288d1' : '#37474f';
        ctx.fillRect(x * BLOCO + 1, y * BLOCO + 1, BLOCO - 2, BLOCO - 2);
      }
    }
  }

  ctx.fillStyle = 'rgba(0, 230, 118, 0.45)';
  ctx.beginPath();
  ctx.arc(alvoMissao.x, alvoMissao.y, 12, 0, Math.PI * 2);
  ctx.fill();

  veiculos.forEach(v => {
    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.rotate(v.ang);
    ctx.fillStyle = v.explodido ? '#111' : v.cor;
    ctx.beginPath();
    ctx.roundRect(-11, -6, 22, 12, 3);
    ctx.fill();
    ctx.restore();
  });

  if (!player.dentroVeiculo) {
    ctx.fillStyle = '#00e676';
    ctx.beginPath();
    ctx.arc(player.x, player.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  desenharChuva();
  desenharEstrelasBrilhantes();
  desenharEquipamentoECameraHUD();
  desenharMinimapa();
}

function renderizar3D() {
  if (cameraModo === 2) {
    renderizarVisaoAerea();
    return;
  }

  ctx.clearRect(0, 0, W, H);

  // Limita a inclinação vertical para não afundar os prédios
  const pitchLimitado = Math.max(-0.22, Math.min(0.45, player.pitch));
  const horizonteY = H * 0.46 + pitchLimitado * H * 0.65;
  desenharCeuSolLuaERelogio(horizonteY);

  const hora = Math.floor(minutosDia / 60);
  const ehNoite = (hora < 6 || hora >= 18 || chovendo) && mapaAtual !== 'futuro';
  const recuoCam = cameraModo === 1 ? (player.dentroVeiculo ? 26 : 18) : 0;
  let camX = player.x - Math.cos(player.ang) * recuoCam;
  let camY = player.y - Math.sin(player.ang) * recuoCam;

  if (colideComParede(camX, camY, 2, false)) {
    camX = player.x;
    camY = player.y;
  }

  const alturaOlhos = player.andar === 1 ? 0.92 : (cameraModo === 1 ? 0.55 : 0.35);
  desenharPistaRealista(horizonteY);

  const FOV = Math.PI / 3;
  const estilosPredios = mapaAtual === 'futuro' ? {
    2: { f: '#00838f', s: '#006064', alt: 1.1, janela: '#00e5ff' },
    3: { f: '#e1f5fe', s: '#81d4fa', alt: 1.25, janela: '#00b0ff' },
    5: { f: '#01579b', s: '#002f6c', alt: 1.15, janela: '#80d8ff' },
    7: { f: '#0288d1', s: '#01579b', alt: 0.75, janela: '#e0f7fa' },
    10: { f: '#0277bd', s: '#01579b', alt: 1.65, janela: '#80d8ff' },
    11: { f: '#0097a7', s: '#006064', alt: 1.45, janela: '#e0f7fa' },
    12: { f: '#29b6f6', s: '#0288d1', alt: 1.25, janela: '#ffffff' },
    13: { f: '#039be5', s: '#01579b', alt: 1.55, janela: '#b3e5fc' },
    14: { f: '#4dd0e1', s: '#0097a7', alt: 1.70, janela: '#ffffff' },
    15: { f: '#00acc1', s: '#00838f', alt: 1.30, janela: '#e0f7fa' }
  } : {
    2: { f: '#b71c1c', s: '#7f0000', alt: 0.95, janela: '#ffd600' },
    3: { f: '#eceff1', s: '#b0bec5', alt: 1.15, janela: '#ff1744' },
    5: { f: '#1a237e', s: '#0d144a', alt: 1.05, janela: '#00e5ff' },
    7: { f: '#37474f', s: '#263238', alt: 0.65, janela: '#80d8ff' },
    10: { f: '#1e3a5f', s: '#132640', alt: 1.45, janela: '#80d8ff' },
    11: { f: '#00695c', s: '#004d40', alt: 1.25, janela: '#a7ffeb' },
    12: { f: '#4e342e', s: '#301f1b', alt: 0.95, janela: '#ffe082' },
    13: { f: '#4a148c', s: '#311b92', alt: 1.35, janela: '#ea80fc' },
    14: { f: '#37474f', s: '#263238', alt: 1.50, janela: '#fff59d' },
    15: { f: '#bf360c', s: '#870000', alt: 1.00, janela: '#ffcc80' }
  };

  for (let col = 0; col < W; col += 2) {
    const raioAng = player.ang - FOV / 2 + (col / W) * FOV;
    const sin = Math.sin(raioAng);
    const cos = Math.cos(raioAng);
    let dist = 0;
    let tipoBloco = 10;
    let ladoSombra = false;

    while (dist < 420) {
      dist += 1.5;
      const rx = camX + cos * dist;
      const ry = camY + sin * dist;
      const gx = Math.floor(rx / BLOCO);
      const gy = Math.floor(ry / BLOCO);

      if (gx < 0 || gy < 0 || gx >= MAPA_TAM || gy >= MAPA_TAM) {
        tipoBloco = 10;
        break;
      }

      const celula = mapa[gy][gx];
      if (celula !== 0 && celula !== 4 && celula !== 6) {
        tipoBloco = celula;
        const bordaX = rx % BLOCO;
        ladoSombra = bordaX < 1.8 || bordaX > BLOCO - 1.8;
        break;
      }
    }

    const distCorrigida = dist * Math.cos(raioAng - player.ang);
    zBuffer[col] = distCorrigida;
    zBuffer[col + 1] = distCorrigida;

    const est = estilosPredios[tipoBloco] || estilosPredios[10];
    const alturaParede = Math.min(H * 1.6, ((BLOCO * H) / Math.max(1, distCorrigida)) * est.alt);
    const baseParede = horizonteY + ((BLOCO * H) / Math.max(1, distCorrigida)) * alturaOlhos;
    const topo = baseParede - alturaParede;

    ctx.fillStyle = ladoSombra ? est.s : est.f;
    ctx.fillRect(col, topo, 2, alturaParede);

    ctx.fillStyle = mapaAtual === 'futuro' ? '#00e5ff' : '#90a4ae';
    ctx.fillRect(col, baseParede - 4, 2, 4);

    if (distCorrigida < 260 && col % 10 === 0 && alturaParede > 35) {
      ctx.fillStyle = (ehNoite || mapaAtual === 'futuro') ? est.janela : 'rgba(15, 25, 40, 0.45)';
      for (let j = topo + 12; j < baseParede - 16; j += 18) {
        ctx.fillRect(col, j, 2, 8);
      }
    }
  }

  // Coleta e ordena todos os sprites 3D
  const sprites = [];
  sprites.push({ x: alvoMissao.x, y: alvoMissao.y, tipo: 'feixe', cor: 'rgba(0, 230, 118, 0.3)' });
  sprites.push({ x: lojaArmasPos.x, y: lojaArmasPos.y, tipo: 'feixe', cor: 'rgba(0, 229, 255, 0.28)' });
  sprites.push({ x: hospitalPos.x, y: hospitalPos.y, tipo: 'feixe', cor: 'rgba(255, 23, 68, 0.25)' });
  sprites.push({ x: aeroportoPos.x, y: aeroportoPos.y, tipo: 'feixe', cor: 'rgba(128, 216, 255, 0.35)' });

  postes.forEach((pt, idx) => {
    const prox = postes[(idx + 1) % postes.length];
    sprites.push({ x: pt.x, y: pt.y, tipo: 'poste', prox });
  });

  if (cameraModo === 1) {
    if (player.dentroVeiculo) {
      const v = player.dentroVeiculo;
      sprites.push({ x: v.x, y: v.y, tipo: v.tipo, cor: v.cor, corEscura: v.corEscura, explodido: v.explodido });
    } else {
      sprites.push({
        x: player.x,
        y: player.y,
        tipo: 'jogador_3p',
        ref: { camisa: '#212121', cabelo: '#3e2723', pele: '#f1c27d', ehRobo: false, vel: player.vel, x: player.x }
      });
    }
  }

  veiculos.forEach(v => {
    if (v !== player.dentroVeiculo) {
      sprites.push({ x: v.x, y: v.y, tipo: v.tipo, cor: v.cor, corEscura: v.corEscura, explodido: v.explodido });
    }
  });

  viaturas.forEach(via => {
    sprites.push({ x: via.x, y: via.y, tipo: 'policia', cor: '#1565c0', corEscura: '#0d47a1', explodido: via.explodido });
  });

  tanques.forEach(tq => sprites.push({ x: tq.x, y: tq.y, tipo: 'tanque' }));
  helicopteros.forEach(heli => sprites.push({ x: heli.x, y: heli.y, tipo: 'helicoptero', z: heli.z }));
  rapelPoliciais.forEach(rp => sprites.push({ x: rp.x, y: rp.y, tipo: 'rapel', z: rp.z }));
  policiaisAPe.forEach(pol => sprites.push({ x: pol.x, y: pol.y, tipo: 'policial_pe', ref: pol }));
  soldadosExercito.forEach(sol => sprites.push({ x: sol.x, y: sol.y, tipo: 'soldado_exercito', ref: sol }));
  pedestres.forEach(ped => sprites.push({ x: ped.x, y: ped.y, tipo: 'pedestre', ref: ped }));
  animais.forEach(an => sprites.push({ x: an.x, y: an.y, tipo: 'animal', ref: an }));
  notasDinheiro.forEach(n => sprites.push({ x: n.x, y: n.y, tipo: 'dinheiro' }));
  particulas.forEach(pt => sprites.push({ x: pt.x, y: pt.y, tipo: 'particula', cor: pt.cor, z: pt.z || 0, tam: pt.tam || 4 }));

  sprites.forEach(sp => {
    sp.dist = Math.hypot(sp.x - camX, sp.y - camY);
  });
  sprites.sort((a, b) => b.dist - a.dist);

  sprites.forEach(sp => {
    const dx = sp.x - camX;
    const dy = sp.y - camY;
    let angSprite = Math.atan2(dy, dx) - player.ang;
    while (angSprite > Math.PI) angSprite -= Math.PI * 2;
    while (angSprite < -Math.PI) angSprite += Math.PI * 2;

    if (Math.abs(angSprite) < FOV * 0.78 && sp.dist > 4) {
      const telaX = (0.5 + angSprite / FOV) * W;
      const colIdx = Math.floor(Math.max(0, Math.min(W - 1, telaX)));

      if (sp.tipo === 'feixe') {
        const larg = Math.max(4, Math.min(26, 420 / sp.dist));
        ctx.fillStyle = sp.cor;
        ctx.fillRect(telaX - larg / 2, 0, larg, horizonteY + 40);
        return;
      }

      if (sp.dist < zBuffer[colIdx] || sp.tipo === 'helicoptero' || sp.tipo === 'rapel') {
        const escala = (BLOCO * H) / sp.dist;
        const baseY = horizonteY + ((BLOCO * H) / sp.dist) * (alturaOlhos - 0.35);

        if (sp.tipo === 'poste') {
          let proxTelaX = null;
          let proxBaseY = null;
          let proxEscala = null;

          if (sp.prox) {
            const pdx = sp.prox.x - camX;
            const pdy = sp.prox.y - camY;
            const pdist = Math.hypot(pdx, pdy);
            let pang = Math.atan2(pdy, pdx) - player.ang;
            while (pang > Math.PI) pang -= Math.PI * 2;
            while (pang < -Math.PI) pang += Math.PI * 2;

            if (Math.abs(pang) < FOV * 0.55 && pdist > 8 && pdist < 140) {
              proxTelaX = (0.5 + pang / FOV) * W;
              proxEscala = (BLOCO * H) / pdist;
              proxBaseY = horizonteY + ((BLOCO * H) / pdist) * (alturaOlhos - 0.35);
            }
          }
          desenharPosteComFios3D(telaX, baseY, escala, proxTelaX, proxBaseY, proxEscala);
        } else if (sp.tipo === 'carro' || sp.tipo === 'carro_voador') {
          desenharCarroRealista(telaX, baseY, escala, sp.cor, sp.corEscura, false, sp.explodido, sp.tipo === 'carro_voador');
        } else if (sp.tipo === 'onibus') {
          desenharOnibus3D(telaX, baseY, escala, sp.cor, sp.explodido);
        } else if (sp.tipo === 'aviao') {
          desenharAviao3D(telaX, baseY, escala, sp.cor);
        } else if (sp.tipo.startsWith('moto')) {
          desenharMotoRealista(telaX, baseY, escala, sp.cor, sp.tipo, sp.explodido);
        } else if (sp.tipo === 'policia') {
          desenharCarroRealista(telaX, baseY, escala, sp.cor, sp.corEscura, true, sp.explodido, false);
        } else if (sp.tipo === 'tanque') {
          desenharTanque3D(telaX, baseY, escala);
        } else if (sp.tipo === 'helicoptero') {
          desenharHelicoptero3D(telaX, baseY, escala, sp.z);
        } else if (sp.tipo === 'rapel') {
          const topoCordaY = baseY - 46 * (escala * 0.032);
          const polY = baseY - sp.z * (escala * 0.032);
          ctx.strokeStyle = '#111';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(telaX, topoCordaY);
          ctx.lineTo(telaX, polY + escala * 0.45);
          ctx.stroke();
          desenharPessoaRealista(telaX, polY, escala, { vel: 0, x: sp.x, pele: '#f1c27d' }, 'policia', 'smg');
        } else if (sp.tipo === 'policial_pe') {
          desenharPessoaRealista(telaX, baseY, escala, sp.ref, 'policia', 'pistola');
        } else if (sp.tipo === 'soldado_exercito') {
          desenharPessoaRealista(telaX, baseY, escala, sp.ref, 'exercito', 'smg');
        } else if (sp.tipo === 'jogador_3p') {
          desenharPessoaRealista(telaX, baseY, escala, sp.ref, 'civil', armaEquipada);
        } else if (sp.tipo === 'pedestre') {
          desenharPessoaRealista(telaX, baseY, escala, sp.ref, 'civil', null);
        } else if (sp.tipo === 'animal') {
          desenharAnimal3D(telaX, baseY, escala, sp.ref);
        } else if (sp.tipo === 'dinheiro') {
          const dw = escala * 0.18;
          const dh = escala * 0.1;
          ctx.fillStyle = '#00e676';
          ctx.beginPath();
          ctx.roundRect(telaX - dw / 2, baseY + escala * 0.38, dw, dh, 2);
          ctx.fill();
        } else if (sp.tipo === 'particula') {
          const pyPart = baseY + escala * 0.35 - sp.z * (escala * 0.03);
          ctx.fillStyle = sp.cor;
          ctx.beginPath();
          ctx.arc(telaX, pyPart, Math.max(2, sp.tam * (escala * 0.012)), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  });

  // Interior em 1ª Pessoa
  if (cameraModo === 0) {
    if (player.dentroVeiculo) {
      const v = player.dentroVeiculo;
      const giro = (teclas.esq ? -0.45 : 0) + (teclas.dir ? 0.45 : 0);
      if (v.tipo.startsWith('moto')) {
        ctx.save();
        ctx.translate(W / 2, H - 30);
        ctx.rotate(giro * 0.6);
        ctx.strokeStyle = v.tipo === 'moto_voadora' ? '#00e5ff' : '#cfd8dc';
        ctx.lineWidth = 12;
        ctx.beginPath();
        if (v.tipo === 'moto_custom') {
          ctx.moveTo(-180, -45);
          ctx.lineTo(-85, 10);
          ctx.lineTo(85, 10);
          ctx.lineTo(180, -45);
        } else {
          ctx.moveTo(-190, 20);
          ctx.lineTo(-70, -25);
          ctx.lineTo(70, -25);
          ctx.lineTo(190, 20);
        }
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.fillStyle = v.cor;
        ctx.beginPath();
        ctx.moveTo(W * 0.16, H);
        ctx.lineTo(W * 0.28, H - 90);
        ctx.lineTo(W * 0.72, H - 90);
        ctx.lineTo(W * 0.84, H);
        ctx.fill();
        ctx.fillStyle = '#0d1017';
        ctx.fillRect(0, H - 68, W, 68);
        ctx.save();
        ctx.translate(W * 0.28, H - 25);
        ctx.rotate(giro);
        ctx.strokeStyle = '#37474f';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.arc(0, 0, 52, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 6, 0, Math.PI * 2);
      ctx.stroke();
      const gx = W * 0.6;
      const gy = H - 115 + recuoArma;
      if (flashTiro > 0) {
        ctx.fillStyle = '#ffea00';
        ctx.beginPath();
        ctx.arc(gx + 14, gy - 12, armaEquipada === 'bazuca' ? 42 : 22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = armaEquipada === 'bazuca' ? '#3b5323' : '#37474f';
      ctx.beginPath();
      ctx.roundRect(gx, gy - (armaEquipada === 'bazuca' ? 35 : 0), armaEquipada === 'bazuca' ? 48 : 32, 110, 8);
      ctx.fill();
    }
  }
  desenharChuva();
  desenharEstrelasBrilhantes();
  desenharEquipamentoECameraHUD();
  desenharMinimapa();
}

function desenharMinimapa() {
  const rx = W - 75;
  const ry = 75;
  const raio = 56;

  ctx.save();
  ctx.beginPath();
  ctx.arc(rx, ry, raio, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10, 15, 25, 0.85)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = mapaAtual === 'futuro' ? '#00e5ff' : '#00e676';
  ctx.stroke();
  ctx.clip();

  ctx.translate(rx, ry);
  ctx.rotate(-player.ang - Math.PI / 2);

  for (let y = 0; y < MAPA_TAM; y++) {
    for (let x = 0; x < MAPA_TAM; x++) {
      if (mapa[y][x] !== 0) {
        ctx.fillStyle = mapaAtual === 'futuro' ? '#0288d1' : '#455a64';
        ctx.fillRect((x * BLOCO - player.x) * 0.35, (y * BLOCO - player.y) * 0.35, BLOCO * 0.35, BLOCO * 0.35);
      }
    }
  }

  ctx.fillStyle = '#00e676';
  ctx.beginPath();
  ctx.arc((alvoMissao.x - player.x) * 0.35, (alvoMissao.y - player.y) * 0.35, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#80d8ff';
  ctx.beginPath();
  ctx.arc((aeroportoPos.x - player.x) * 0.35, (aeroportoPos.y - player.y) * 0.35, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(rx, ry - 5);
  ctx.lineTo(rx - 4, ry + 4);
  ctx.lineTo(rx + 4, ry + 4);
  ctx.closePath();
  ctx.fill();
}

function atualizarHUD() {
  const nomesArmas = { pistola: 'Pistola 9mm', smg: 'SMG MP5', escopeta: 'Escopeta 12', bazuca: 'Bazuca RPG' };
  document.getElementById('dinheiro').innerText = '$' + dinheiro;
  document.getElementById('vida-gta').innerText = Math.ceil(vida) + '%';
  document.getElementById('arma-atual').innerText = nomesArmas[armaEquipada];
}

function loopPrincipal() {
  atualizarLogica();
  renderizar3D();
  requestAnimationFrame(loopPrincipal);
}

iniciarPartida();
loopPrincipal();