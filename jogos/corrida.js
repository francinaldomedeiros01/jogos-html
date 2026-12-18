const canvas = document.getElementById('gameCanvas') || document.querySelector('canvas');
const ctx = canvas.getContext('2d');

const W = canvas.width = 960;
const H = canvas.height = 540;

const TOTAL_SEGMENTOS = 600;
const SEG_TAM = 120;
const PISTA_LARG = 1050;
const TOTAL_VOLTAS = 3;

let segmentos = [];
let rivais = [];
let particulas = [];
let teclas = { esq: false, dir: false, cima: false, baixo: false, nitro: false };

let posZ = 0;
let playerX = 0;
let vel = 0;
let nitro = 100;
let usandoNitro = false;
let timerBoost = 0;
let voltaAtual = 1;
let tempoMs = 0;
let corridaFinalizada = false;
let frame = 0;
let ultimoTempo = performance.now();

// Controles de Teclado
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'a' || e.key === 'ArrowLeft') teclas.esq = true;
  if (k === 'd' || e.key === 'ArrowRight') teclas.dir = true;
  if (k === 'w' || e.key === 'ArrowUp') teclas.cima = true;
  if (k === 's' || e.key === 'ArrowDown') teclas.baixo = true;
  if (e.key === ' ' || e.key === 'Shift') teclas.nitro = true;
  if (k === 'r') reiniciarCorrida();
});

window.addEventListener('keyup', e => {
  const k = e.key.toLowerCase();
  if (k === 'a' || e.key === 'ArrowLeft') teclas.esq = false;
  if (k === 'd' || e.key === 'ArrowRight') teclas.dir = false;
  if (k === 'w' || e.key === 'ArrowUp') teclas.cima = false;
  if (k === 's' || e.key === 'ArrowDown') teclas.baixo = false;
  if (e.key === ' ' || e.key === 'Shift') teclas.nitro = false;
});

function criarPista() {
  segmentos = [];
  for (let i = 0; i < TOTAL_SEGMENTOS; i++) {
    let curva = 0;
    let inclinacao = 0;
    let ehLoop = false;
    let temBoost = false;

    // Curvas suaves e desafiadoras
    if (i > 35 && i < 110) curva = 2.4;
    else if (i > 130 && i < 200) curva = -2.8;
    else if (i > 240 && i < 310) curva = 3.1;
    else if (i > 370 && i < 450) curva = -2.5;
    else if (i > 490 && i < 560) curva = 2.2;

    // Elevações suaves (sem enterrar a câmera)
    if (i > 70 && i < 150) {
      inclinacao = Math.sin(((i - 70) / 80) * Math.PI) * 180;
    } else if (i > 210 && i < 290) {
      inclinacao = Math.sin(((i - 210) / 80) * Math.PI) * 240;
      ehLoop = true;
    } else if (i > 330 && i < 410) {
      inclinacao = -Math.sin(((i - 330) / 80) * Math.PI) * 110;
    } else if (i > 440 && i < 530) {
      inclinacao = Math.sin(((i - 440) / 90) * Math.PI) * 210;
      ehLoop = true;
    }

    // Pads de Boost na pista
    if (i % 75 === 20) temBoost = true;

    const par = Math.floor(i / 2) % 2 === 0;
    segmentos.push({
      indice: i,
      curva,
      inclinacao,
      ehLoop,
      temBoost,
      corAsfalto: par ? '#111724' : '#0d121d',
      corMureta: par ? '#ff6d00' : '#e65100'
    });
  }
}

function criarRivais() {
  const paleta = [
    { cor: '#ff1744', brilho: '#ff8a80', faixa: '#00e5ff' },
    { cor: '#00e5ff', brilho: '#84ffff', faixa: '#ffea00' },
    { cor: '#00e676', brilho: '#b9f6ca', faixa: '#ffffff' },
    { cor: '#d500f9', brilho: '#ea80fc', faixa: '#00e5ff' },
    { cor: '#ff9100', brilho: '#ffd180', faixa: '#ff1744' }
  ];

  rivais = [];
  for (let i = 0; i < 11; i++) {
    const estilo = paleta[i % paleta.length];
    rivais.push({
      id: i + 1,
      z: (i + 1) * 3800,
      offset: ((i % 3) - 1) * 0.48 + (Math.random() * 0.16 - 0.08),
      velBase: 145 + (i % 5) * 8,
      cor: estilo.cor,
      brilho: estilo.brilho,
      faixa: estilo.faixa
    });
  }
}

function reiniciarCorrida() {
  criarPista();
  criarRivais();
  posZ = 0;
  playerX = 0;
  vel = 0;
  nitro = 100;
  usandoNitro = false;
  timerBoost = 0;
  voltaAtual = 1;
  tempoMs = 0;
  corridaFinalizada = false;
  particulas = [];
}

function calcularPosicaoCorrida() {
  const distPlayer = (voltaAtual - 1) * (TOTAL_SEGMENTOS * SEG_TAM) + posZ;
  let pos = 1;
  rivais.forEach(r => {
    if (r.z > distPlayer) pos++;
  });
  return pos;
}

function formatarTempo(ms) {
  const totalSeg = ms / 1000;
  const min = Math.floor(totalSeg / 60);
  const seg = Math.floor(totalSeg % 60);
  const cent = Math.floor((ms % 1000) / 10);
  return `${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}.${String(cent).padStart(2, '0')}`;
}

function atualizar(agora) {
  const dt = Math.min(0.05, (agora - ultimoTempo) / 1000);
  ultimoTempo = agora;
  frame++;

  if (!corridaFinalizada) {
    tempoMs += dt * 1000;

    // Nitro e Boost
    usandoNitro = teclas.nitro && nitro > 2 && vel > 40;
    if (usandoNitro) {
      nitro = Math.max(0, nitro - 28 * dt);
    } else {
      nitro = Math.min(100, nitro + 7 * dt);
    }

    if (timerBoost > 0) timerBoost = Math.max(0, timerBoost - dt);

    const velMax = (usandoNitro || timerBoost > 0) ? 245 : 185;
    const acel = (usandoNitro || timerBoost > 0) ? 145 : 88;

    if (teclas.cima) {
      vel += acel * dt;
    } else if (teclas.baixo) {
      vel -= 170 * dt;
    } else {
      vel -= 42 * dt;
    }

    vel = Math.max(0, Math.min(velMax, vel));

    // Direção e força centrífuga nas curvas
    const baseIdx = Math.floor(posZ / SEG_TAM) % TOTAL_SEGMENTOS;
    const segAtual = segmentos[baseIdx];
    const fatorDir = (vel / 185) * 1.45 * dt;

    if (teclas.esq) playerX -= fatorDir;
    if (teclas.dir) playerX += fatorDir;

    playerX -= segAtual.curva * (vel / 220) * 0.42 * dt;

    // Colisão com as muretas laterais + faíscas
    if (Math.abs(playerX) > 0.88) {
      playerX = Math.sign(playerX) * 0.88;
      vel *= 0.96;
      for (let i = 0; i < 3; i++) {
        particulas.push({
          x: playerX < 0 ? 140 + Math.random() * 60 : W - 200 + Math.random() * 60,
          y: H * 0.65 + Math.random() * 60,
          vx: (Math.random() - 0.5) * 8,
          vy: -Math.random() * 6,
          vida: 14,
          cor: Math.random() > 0.5 ? '#ffab00' : '#00e5ff'
        });
      }
    }

    // Ativa Speed Boost ao passar no pad luminoso
    if (segAtual.temBoost && Math.abs(playerX) < 0.42) {
      timerBoost = 1.6;
    }

    // Avanço na pista e contagem de voltas
    const comprimentoTotal = TOTAL_SEGMENTOS * SEG_TAM;
    posZ += vel * 18 * dt;
    if (posZ >= comprimentoTotal) {
      posZ -= comprimentoTotal;
      voltaAtual++;
      if (voltaAtual > TOTAL_VOLTAS) {
        voltaAtual = TOTAL_VOLTAS;
        corridaFinalizada = true;
      }
    }

    // Atualiza carros rivais
    rivais.forEach(r => {
      r.z += r.velBase * 17.5 * dt;
      const rSeg = segmentos[Math.floor((r.z % comprimentoTotal) / SEG_TAM)];
      r.offset += Math.sin(frame * 0.02 + r.id) * 0.002 - rSeg.curva * 0.0005;
      r.offset = Math.max(-0.72, Math.min(0.72, r.offset));

      // Colisão leve com rival
      const dz = ((r.z % comprimentoTotal) - posZ + comprimentoTotal) % comprimentoTotal;
      if (dz < 110 && Math.abs(r.offset - playerX) < 0.28) {
        vel *= 0.78;
        playerX += (playerX > r.offset ? 0.14 : -0.14);
      }
    });
  }

  // Atualiza partículas
  particulas.forEach(pt => {
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.vida--;
  });
  particulas = particulas.filter(pt => pt.vida > 0);
  if (voltaAtual > TOTAL_VOLTAS) {
    voltaAtual = TOTAL_VOLTAS;
    corridaFinalizada = true;
    const recAtual = parseInt(localStorage.getItem('rec_corrida') || '0', 10);
    if (recAtual === 0 || tempoMs < recAtual) {
      localStorage.setItem('rec_corrida', Math.floor(tempoMs));
    }
  }

  renderizar();
  requestAnimationFrame(atualizar);
}

function desenharCeuECidadeDetalhada(curvaAtual, horizonteY) {
  // Gradiente pôr do sol cyberpunk 2099
  const gradCeu = ctx.createLinearGradient(0, 0, 0, horizonteY);
  gradCeu.addColorStop(0, '#070919');
  gradCeu.addColorStop(0.45, '#1d1147');
  gradCeu.addColorStop(0.78, '#b71c1c');
  gradCeu.addColorStop(1, '#ff8f00');
  ctx.fillStyle = gradCeu;
  ctx.fillRect(0, 0, W, horizonteY);

  // Sol Retrowave gigante no horizonte
  const solX = W * 0.5 - curvaAtual * 28;
  const solY = horizonteY - 16;
  const gradSol = ctx.createLinearGradient(0, solY - 68, 0, solY + 20);
  gradSol.addColorStop(0, '#fff59d');
  gradSol.addColorStop(0.5, '#ff9100');
  gradSol.addColorStop(1, '#ff1744');
  ctx.fillStyle = gradSol;
  ctx.beginPath();
  ctx.arc(solX, solY, 64, Math.PI, 0);
  ctx.fill();

  // Horizonte urbano futurista com arranha-céus e luzes neon
  const deslocCidade = ((posZ * 0.015) + curvaAtual * 45) % 120;
  for (let i = -2; i < 16; i++) {
    const bx = i * 72 - deslocCidade;
    const bh = 34 + ((i * 29) % 58);
    const by = horizonteY - bh;

    ctx.fillStyle = '#090d1a';
    ctx.fillRect(bx, by, 58, bh);

    // Contorno neon no topo dos prédios
    ctx.fillStyle = i % 2 === 0 ? '#00e5ff' : '#ff6d00';
    ctx.fillRect(bx, by, 58, 2);

    // Janelas iluminadas
    ctx.fillStyle = 'rgba(0, 229, 255, 0.35)';
    for (let wy = by + 8; wy < horizonteY - 6; wy += 10) {
      for (let wx = bx + 8; wx < bx + 48; wx += 12) {
        if ((wx + wy + i) % 3 === 0) {
          ctx.fillRect(wx, wy, 6, 4);
        }
      }
    }
  }
}

function desenharCarroRivalDetalhado(rx, ry, rw, rh, r) {
  // Sombra projetada no asfalto
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.ellipse(rx, ry, rw * 0.54, rh * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Difusor traseiro e pneus largos
  ctx.fillStyle = '#0a0e17';
  ctx.beginPath();
  ctx.roundRect(rx - rw * 0.48, ry - rh * 0.42, rw * 0.96, rh * 0.36, 4);
  ctx.fill();

  // Carroceria principal esportiva com gradiente
  const gradCarro = ctx.createLinearGradient(rx - rw * 0.5, ry - rh, rx + rw * 0.5, ry);
  gradCarro.addColorStop(0, r.cor);
  gradCarro.addColorStop(0.5, r.brilho);
  gradCarro.addColorStop(1, r.cor);
  ctx.fillStyle = gradCarro;
  ctx.beginPath();
  ctx.moveTo(rx - rw * 0.5, ry - rh * 0.25);
  ctx.lineTo(rx - rw * 0.42, ry - rh * 0.68);
  ctx.lineTo(rx + rw * 0.42, ry - rh * 0.68);
  ctx.lineTo(rx + rw * 0.5, ry - rh * 0.25);
  ctx.closePath();
  ctx.fill();

  // Cabine e vidro traseiro inclinado
  ctx.fillStyle = '#0d1522';
  ctx.beginPath();
  ctx.moveTo(rx - rw * 0.34, ry - rh * 0.66);
  ctx.lineTo(rx - rw * 0.24, ry - rh * 0.96);
  ctx.lineTo(rx + rw * 0.24, ry - rh * 0.96);
  ctx.lineTo(rx + rw * 0.34, ry - rh * 0.66);
  ctx.closePath();
  ctx.fill();

  // Aerofólio traseiro
  ctx.fillStyle = '#111622';
  ctx.fillRect(rx - rw * 0.46, ry - rh * 0.84, rw * 0.92, rh * 0.08);
  ctx.fillStyle = r.brilho;
  ctx.fillRect(rx - rw * 0.46, ry - rh * 0.85, rw * 0.92, 2);

  // Lanternas LED traseiras afiladas
  ctx.fillStyle = r.faixa;
  ctx.fillRect(rx - rw * 0.44, ry - rh * 0.54, rw * 0.28, rh * 0.09);
  ctx.fillRect(rx + rw * 0.16, ry - rh * 0.54, rw * 0.28, rh * 0.09);

  // Chamas azuis dos escapamentos duplos
  const chama = (0.8 + Math.sin(frame * 0.8 + rx) * 0.25) * (rw * 0.11);
  ctx.fillStyle = '#00e5ff';
  ctx.beginPath();
  ctx.arc(rx - rw * 0.24, ry - rh * 0.24, chama, 0, Math.PI * 2);
  ctx.arc(rx + rw * 0.24, ry - rh * 0.24, chama, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(rx - rw * 0.24, ry - rh * 0.24, chama * 0.5, 0, Math.PI * 2);
  ctx.arc(rx + rw * 0.24, ry - rh * 0.24, chama * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function renderizar() {
  ctx.clearRect(0, 0, W, H);

  const baseIdx = Math.floor(posZ / SEG_TAM) % TOTAL_SEGMENTOS;
  const segBase = segmentos[baseIdx];
  const proxSeg = segmentos[(baseIdx + 1) % TOTAL_SEGMENTOS];
  const interpSeg = (posZ % SEG_TAM) / SEG_TAM;

  // Altura dinâmica da câmera acompanha a inclinação da pista (corrige bug de entrar debaixo da pista)
  const inclinacaoAtual = segBase.inclinacao + (proxSeg.inclinacao - segBase.inclinacao) * interpSeg;
  const alturaCamera = 155 + inclinacaoAtual;
  const horizonteY = Math.max(H * 0.28, Math.min(H * 0.56, H * 0.44 + inclinacaoAtual * 0.22));

  desenharCeuECidadeDetalhada(segBase.curva, horizonteY);

  // Fundo escuro abaixo do horizonte
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, horizonteY, W, H - horizonteY);

  let xCurva = 0;
  let dxCurva = -(segBase.curva * interpSeg);
  const camadas = [];

  for (let n = 0; n < 95; n++) {
    const seg = segmentos[(baseIdx + n) % TOTAL_SEGMENTOS];
    const zDist = (n + 1) * SEG_TAM - (posZ % SEG_TAM);
    if (zDist <= 12) continue;

    const escala = 215 / zDist;
    const projX = W / 2 + (xCurva - playerX * PISTA_LARG) * escala;
    const projY = horizonteY + (alturaCamera - seg.inclinacao) * escala;
    const projW = PISTA_LARG * escala;

    if (projY >= horizonteY - 25) {
      camadas.push({ seg, n, zDist, escala, projX, projY, projW });
    }

    xCurva += dxCurva;
    dxCurva += seg.curva * 1.25;
  }

  // Garante que a pista nunca abra espaço vazio na base da tela
  if (camadas.length > 0 && camadas[0].projY < H) {
    camadas[0].projY = H;
  }

  // Renderiza a pista de trás para frente
  for (let i = camadas.length - 1; i > 0; i--) {
    const c1 = camadas[i];
    const c2 = camadas[i - 1];

    // Muretas laterais elevadas laranja (estilo Hot Wheels)
    const m1 = c1.projW * 0.088;
    const m2 = c2.projW * 0.088;
    const altM1 = c1.projW * 0.082;
    const altM2 = c2.projW * 0.082;

    ctx.fillStyle = c1.seg.corMureta;
    ctx.beginPath();
    ctx.moveTo(c1.projX - c1.projW - m1, c1.projY - altM1);
    ctx.lineTo(c1.projX + c1.projW + m1, c1.projY - altM1);
    ctx.lineTo(c2.projX + c2.projW + m2, c2.projY - altM2);
    ctx.lineTo(c2.projX - c2.projW - m2, c2.projY - altM2);
    ctx.closePath();
    ctx.fill();

    // Trilho superior neon ciano das barreiras
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = Math.max(1.5, c1.escala * 6);
    ctx.beginPath();
    ctx.moveTo(c1.projX - c1.projW - m1 * 0.5, c1.projY - altM1);
    ctx.lineTo(c2.projX - c2.projW - m2 * 0.5, c2.projY - altM2);
    ctx.moveTo(c1.projX + c1.projW + m1 * 0.5, c1.projY - altM1);
    ctx.lineTo(c2.projX + c2.projW + m2 * 0.5, c2.projY - altM2);
    ctx.stroke();

    // Asfalto escuro da pista
    ctx.fillStyle = c1.seg.corAsfalto;
    ctx.beginPath();
    ctx.moveTo(c1.projX - c1.projW, c1.projY);
    ctx.lineTo(c1.projX + c1.projW, c1.projY);
    ctx.lineTo(c2.projX + c2.projW, c2.projY);
    ctx.lineTo(c2.projX - c2.projW, c2.projY);
    ctx.closePath();
    ctx.fill();

    // Linhas divisórias das 4 pistas
    if (c1.seg.indice % 2 === 0) {
      ctx.fillStyle = 'rgba(128, 216, 255, 0.75)';
      [-0.5, 0, 0.5].forEach(faixa => {
        const lw1 = c1.projW * 0.015;
        const lw2 = c2.projW * 0.015;
        ctx.beginPath();
        ctx.moveTo(c1.projX + c1.projW * faixa - lw1, c1.projY);
        ctx.lineTo(c1.projX + c1.projW * faixa + lw1, c1.projY);
        ctx.lineTo(c2.projX + c2.projW * faixa + lw2, c2.projY);
        ctx.lineTo(c2.projX + c2.projW * faixa - lw2, c2.projY);
        ctx.closePath();
        ctx.fill();
      });
    }

    // Pad de Boost (SPEED BOOST) luminoso na pista
    if (c1.seg.temBoost) {
      ctx.fillStyle = 'rgba(0, 229, 255, 0.72)';
      ctx.beginPath();
      ctx.moveTo(c1.projX - c1.projW * 0.35, c1.projY);
      ctx.lineTo(c1.projX + c1.projW * 0.35, c1.projY);
      ctx.lineTo(c2.projX + c2.projW * 0.35, c2.projY);
      ctx.lineTo(c2.projX - c2.projW * 0.35, c2.projY);
      ctx.closePath();
      ctx.fill();
    }

    // Postes de luz neon laterais a cada 10 segmentos
    if (c1.seg.indice % 10 === 0) {
      const altPoste = c1.projW * 0.42;
      ctx.strokeStyle = '#263238';
      ctx.lineWidth = Math.max(2, c1.escala * 8);
      ctx.beginPath();
      ctx.moveTo(c1.projX - c1.projW - m1, c1.projY - altM1);
      ctx.lineTo(c1.projX - c1.projW - m1 * 0.8, c1.projY - altPoste);
      ctx.moveTo(c1.projX + c1.projW + m1, c1.projY - altM1);
      ctx.lineTo(c1.projX + c1.projW + m1 * 0.8, c1.projY - altPoste);
      ctx.stroke();

      ctx.fillStyle = '#00e5ff';
      ctx.beginPath();
      ctx.arc(c1.projX - c1.projW - m1 * 0.8, c1.projY - altPoste, Math.max(2, c1.escala * 10), 0, Math.PI * 2);
      ctx.arc(c1.projX + c1.projW + m1 * 0.8, c1.projY - altPoste, Math.max(2, c1.escala * 10), 0, Math.PI * 2);
      ctx.fill();
    }

    // Setas luminosas >>> nas curvas acentuadas
    if (Math.abs(c1.seg.curva) > 2.1 && c1.seg.indice % 5 === 0) {
      const ladoSeta = c1.seg.curva > 0 ? -1.08 : 1.08;
      const sx = c1.projX + c1.projW * ladoSeta;
      const sy = c1.projY - altM1 * 1.45;
      ctx.fillStyle = '#ffab00';
      ctx.font = `bold ${Math.max(8, Math.floor(c1.escala * 26))}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(c1.seg.curva > 0 ? '>>>' : '<<<', sx, sy);
    }

    // Arcos neon nos trechos de Loop
    if (c1.seg.ehLoop && c1.seg.indice % 7 === 0) {
      ctx.strokeStyle = 'rgba(255, 109, 0, 0.72)';
      ctx.lineWidth = Math.max(3, c1.escala * 18);
      ctx.beginPath();
      ctx.arc(c1.projX, c1.projY, c1.projW * 1.08, Math.PI, 0);
      ctx.stroke();
    }
  }

  // Renderiza carros rivais detalhados
  const comprimentoTotal = TOTAL_SEGMENTOS * SEG_TAM;
  const rivaisVisiveis = rivais
    .map(r => {
      let dz = (r.z % comprimentoTotal) - posZ;
      if (dz < 0) dz += comprimentoTotal;
      return { r, dz };
    })
    .filter(item => item.dz > 70 && item.dz < 90 * SEG_TAM)
    .sort((a, b) => b.dz - a.dz);

  rivaisVisiveis.forEach(({ r, dz }) => {
    const camIdx = Math.floor(dz / SEG_TAM);
    const camada = camadas[camIdx];
    if (!camada) return;

    const rx = camada.projX + r.offset * camada.projW;
    const ry = camada.projY;
    const rw = camada.projW * 0.34;
    const rh = rw * 0.48;
    desenharCarroRivalDetalhado(rx, ry, rw, rh, r);
  });

  // Partículas de faísca
  particulas.forEach(pt => {
    ctx.fillStyle = pt.cor;
    ctx.fillRect(pt.x, pt.y, 4, 4);
  });

  // Linhas de velocidade (Warp) nas bordas ao usar Nitro
  if (usandoNitro || timerBoost > 0) {
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.38)';
    ctx.lineWidth = 2;
    for (let s = 0; s < 14; s++) {
      const ang = (s / 14) * Math.PI * 2 + frame * 0.05;
      const r1 = 260 + (frame * 18 + s * 40) % 140;
      const r2 = r1 + 65;
      ctx.beginPath();
      ctx.moveTo(W / 2 + Math.cos(ang) * r1, H / 2 + Math.sin(ang) * r1 * 0.6);
      ctx.lineTo(W / 2 + Math.cos(ang) * r2, H / 2 + Math.sin(ang) * r2 * 0.6);
      ctx.stroke();
    }
  }

  desenharCockpitRealista();
  desenharHUDFiel();
}
function desenharCockpitRealista() {
  const giro = (teclas.esq ? -0.45 : 0) + (teclas.dir ? 0.45 : 0);
  const vib = (vel > 130 ? Math.sin(frame * 0.9) * 1.2 : 0) + (usandoNitro || timerBoost > 0 ? Math.cos(frame * 1.6) * 2.1 : 0);
  const py = H - 138 + vib;

  // 1. Capô esportivo visível através do para-brisa com entradas de ar e reflexo neon
  const gradCapo = ctx.createLinearGradient(0, py - 34, 0, py + 15);
  gradCapo.addColorStop(0, '#101828');
  gradCapo.addColorStop(1, '#070a12');
  ctx.fillStyle = gradCapo;
  ctx.beginPath();
  ctx.moveTo(130, py + 15);
  ctx.lineTo(240, py - 24);
  ctx.lineTo(W - 240, py - 24);
  ctx.lineTo(W - 130, py + 15);
  ctx.closePath();
  ctx.fill();

  // Vincos aerodinâmicos e faixa neon no capô
  ctx.strokeStyle = (usandoNitro || timerBoost > 0) ? '#ff6d00' : 'rgba(0, 229, 255, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(265, py - 22);
  ctx.lineTo(210, py + 8);
  ctx.moveTo(W - 265, py - 22);
  ctx.lineTo(W - 210, py + 8);
  ctx.stroke();

  // 2. Colunas laterais do para-brisa (A-Pillars) com revestimento em fibra e rebites
  ctx.fillStyle = '#0b0f17';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(116, 0);
  ctx.lineTo(46, H);
  ctx.lineTo(0, H);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(W, 0);
  ctx.lineTo(W - 116, 0);
  ctx.lineTo(W - 46, H);
  ctx.lineTo(W, H);
  ctx.fill();

  // Friso interno metálico nas colunas A
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(112, 0);
  ctx.lineTo(44, H);
  ctx.moveTo(W - 112, 0);
  ctx.lineTo(W - 44, H);
  ctx.stroke();

  // 3. Retrovisores externos aerodinâmicos com reflexo dinâmico
  [
    { x: 10, espX: 16 },
    { x: W - 92, espX: W - 86 }
  ].forEach(ret => {
    ctx.fillStyle = '#141a24';
    ctx.beginPath();
    ctx.roundRect(ret.x, H * 0.48, 82, 42, 12);
    ctx.fill();
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const gradEsp = ctx.createLinearGradient(0, H * 0.48, 0, H * 0.48 + 34);
    gradEsp.addColorStop(0, '#2a1b4d');
    gradEsp.addColorStop(0.55, '#101827');
    gradEsp.addColorStop(1, '#ff6d00');
    ctx.fillStyle = gradEsp;
    ctx.beginPath();
    ctx.roundRect(ret.espX, H * 0.49, 70, 32, 8);
    ctx.fill();

    // Linha de horizonte refletida dentro do espelho
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ret.espX + 6, H * 0.49 + 18 + giro * 8);
    ctx.lineTo(ret.espX + 64, H * 0.49 + 18 - giro * 8);
    ctx.stroke();
  });

  // 4. Painel principal curvo (Dashboard) em couro escuro e fibra de carbono
  const gradPainel = ctx.createLinearGradient(0, py - 20, 0, H);
  gradPainel.addColorStop(0, '#1a2232');
  gradPainel.addColorStop(0.35, '#0e131d');
  gradPainel.addColorStop(1, '#06090f');
  ctx.fillStyle = gradPainel;
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(35, py + 12);
  ctx.quadraticCurveTo(W * 0.34, py - 32, W * 0.50, py + 8);
  ctx.lineTo(W - 35, py + 12);
  ctx.lineTo(W, H);
  ctx.fill();

  // Costura esportiva laranja na borda superior do painel
  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = '#ff6d00';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(42, py + 16);
  ctx.quadraticCurveTo(W * 0.34, py - 26, W * 0.50, py + 12);
  ctx.lineTo(W - 42, py + 16);
  ctx.stroke();
  ctx.restore();

  // Friso LED azul-ciano com brilho neon
  ctx.save();
  ctx.shadowColor = '#00e5ff';
  ctx.shadowBlur = 10;
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(58, py + 34);
  ctx.lineTo(W * 0.47, py + 34);
  ctx.moveTo(W * 0.66, py + 34);
  ctx.lineTo(W - 58, py + 34);
  ctx.stroke();
  ctx.restore();

  // 5. Saídas de ar centrais com aletas metálicas
  ctx.fillStyle = '#090c12';
  ctx.beginPath();
  ctx.roundRect(W * 0.49, py + 12, 142, 18, 4);
  ctx.fill();
  ctx.strokeStyle = '#37474f';
  ctx.lineWidth = 1;
  ctx.strokeRect(W * 0.49, py + 12, 142, 18);

  // 6. Tela GPS Multimídia + Telemetria Central
  const gx = W * 0.49;
  const gy = py + 35;
  ctx.fillStyle = '#05111a';
  ctx.beginPath();
  ctx.roundRect(gx, gy, 142, 78, 6);
  ctx.fill();
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Traçado dinâmico na tela GPS
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(gx + 52, gy + 70);
  ctx.quadraticCurveTo(gx + 52 - playerX * 22, gy + 38, gx + 76, gy + 14);
  ctx.stroke();

  ctx.fillStyle = '#ff6d00';
  ctx.beginPath();
  ctx.arc(gx + 52, gy + 58, 4, 0, Math.PI * 2);
  ctx.fill();

  // Mini barras de telemetria (G-Force / Turbo / Temp) ao lado do GPS
  ctx.fillStyle = '#80d8ff';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('TURBO', gx + 96, gy + 20);
  ctx.fillStyle = '#ff6d00';
  ctx.fillRect(gx + 96, gy + 24, 36 * (vel / 245), 5);

  ctx.fillStyle = '#80d8ff';
  ctx.fillText('GRIP', gx + 96, gy + 42);
  ctx.fillStyle = '#00e676';
  ctx.fillRect(gx + 96, gy + 46, 36 * (1 - Math.abs(playerX) * 0.4), 5);

  ctx.fillStyle = '#80d8ff';
  ctx.fillText('TEMP', gx + 96, gy + 64);
  ctx.fillStyle = '#00e5ff';
  ctx.fillRect(gx + 96, gy + 68, 28, 5);

  // 7. Cluster Digital (Velocímetro sem corte + Barra de LEDs RPM + Marcha)
  const vx = W * 0.34;
  const vy = py + 34;

  // Moldura do painel de instrumentos
  ctx.fillStyle = '#050a12';
  ctx.beginPath();
  ctx.ellipse(vx, vy, 74, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#263238';
  ctx.lineWidth = 3;
  ctx.stroke();

  const kmh = Math.floor(vel * 1.45);
  const marcha = Math.min(6, Math.max(1, Math.floor(kmh / 55) + 1));
  const rpmPct = ((kmh % 55) / 55);

  // Barra de LEDs Shift Light no topo do cluster (Verde -> Amarelo -> Vermelho)
  for (let led = 0; led < 10; led++) {
    const ativo = (led / 10) <= rpmPct || usandoNitro;
    let corLed = '#1b2631';
    if (ativo) {
      if (led < 5) corLed = '#00e676';
      else if (led < 8) corLed = '#ffea00';
      else corLed = '#ff1744';
    }
    ctx.fillStyle = corLed;
    ctx.fillRect(vx - 44 + led * 9, vy - 28, 7, 4);
  }

  // Anel luminoso do velocímetro (posicionado mais acima para nunca cortar o número)
  ctx.strokeStyle = (usandoNitro || timerBoost > 0) ? '#ff6d00' : '#00e5ff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(vx - 10, vy + 2, 24, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(kmh, vx - 10, vy + 5);

  ctx.fillStyle = '#00e5ff';
  ctx.font = 'bold 8px monospace';
  ctx.fillText('KM/H', vx - 10, vy + 15);

  // Indicador de Marcha ao lado
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(vx + 26, vy - 11, 20, 24);
  ctx.fillStyle = '#ffab00';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(marcha, vx + 36, vy + 6);

  // 8. Volante Esportivo Multifuncional + Paddle Shifters + Luvas
  ctx.save();
  ctx.translate(vx, H - 18 + vib);
  ctx.rotate(giro);

  // Borboletas de troca de marcha (Paddle Shifters) atrás do volante
  ctx.fillStyle = '#37474f';
  ctx.beginPath();
  ctx.roundRect(-64, -36, 18, 42, 4);
  ctx.roundRect(46, -36, 18, 42, 4);
  ctx.fill();

  // Aro externo do volante
  ctx.strokeStyle = '#18202c';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.stroke();

  // Marcação central azul-ciano no topo do volante
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 74, -Math.PI * 0.56, -Math.PI * 0.44);
  ctx.stroke();

  // Raios e cubo central
  ctx.fillStyle = '#121822';
  ctx.beginPath();
  ctx.roundRect(-66, -12, 132, 24, 8);
  ctx.roundRect(-14, 0, 28, 68, 8);
  ctx.fill();

  ctx.fillStyle = '#1d2634';
  ctx.beginPath();
  ctx.arc(0, 4, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Botões iluminados no volante
  ctx.fillStyle = '#00e5ff';
  ctx.fillRect(-48, -5, 11, 4);
  ctx.fillRect(37, -5, 11, 4);

  // Luvas táticas segurando as laterais
  [-78, 52].forEach(lx => {
    ctx.fillStyle = '#232a36';
    ctx.beginPath();
    ctx.roundRect(lx, -24, 26, 48, 11);
    ctx.fill();
    ctx.strokeStyle = '#455a64';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#151a22';
    for (let d = 0; d < 4; d++) {
      ctx.fillRect(lx + 4, -15 + d * 9, 18, 4);
    }
  });

  ctx.restore();
}

function desenharHUDFiel() {
  const posCorrida = calcularPosicaoCorrida();

  // Superior Esquerdo: LAP e POS
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`LAP ${voltaAtual} / ${TOTAL_VOLTAS}`, 22, 34);
  ctx.fillStyle = '#b3e5fc';
  ctx.fillText(`POS: ${posCorrida} / ${rivais.length + 1}`, 22, 60);

  // Superior Direito: TIME e Barra de NITRO inclinada
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'right';
  ctx.fillText(`TIME: ${formatarTempo(tempoMs)}`, W - 22, 34);
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#b3e5fc';
  ctx.fillText('NITRO', W - 168, 58);

  ctx.save();
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W - 152, 44);
  ctx.lineTo(W - 22, 44);
  ctx.lineTo(W - 28, 60);
  ctx.lineTo(W - 158, 60);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = (usandoNitro || timerBoost > 0) ? '#ff6d00' : '#00e5ff';
  const largNitro = 124 * (nitro / 100);
  ctx.beginPath();
  ctx.moveTo(W - 150, 46);
  ctx.lineTo(W - 150 + largNitro, 46);
  ctx.lineTo(W - 155 + largNitro, 58);
  ctx.lineTo(W - 155, 58);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Banner Superior Central: SPEED BOOST!
  if (timerBoost > 0 || usandoNitro) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 188, 212, 0.25)';
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 125, 14, 250, 34, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 19px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SPEED BOOST!', W / 2, 37);
    ctx.restore();
  }

  // Minimapa Sinuoso com Grade no canto inferior esquerdo
  const mx = 22;
  const my = H - 142;
  const mw = 108;
  const mh = 116;

  ctx.save();
  ctx.fillStyle = 'rgba(12, 22, 36, 0.84)';
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 10);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(0, 229, 255, 0.14)';
  ctx.lineWidth = 1;
  for (let gx = mx + 18; gx < mx + mw; gx += 18) {
    ctx.beginPath();
    ctx.moveTo(gx, my);
    ctx.lineTo(gx, my + mh);
    ctx.stroke();
  }
  for (let gy = my + 18; gy < my + mh; gy += 18) {
    ctx.beginPath();
    ctx.moveTo(mx, gy);
    ctx.lineTo(mx + mw, gy);
    ctx.stroke();
  }

  const pontosMapa = [
    [mx + 54, my + 102],
    [mx + 30, my + 82],
    [mx + 78, my + 62],
    [mx + 32, my + 38],
    [mx + 68, my + 18],
    [mx + 88, my + 42],
    [mx + 76, my + 88]
  ];

  ctx.strokeStyle = '#90a4ae';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pontosMapa[0][0], pontosMapa[0][1]);
  for (let i = 1; i < pontosMapa.length; i++) {
    ctx.lineTo(pontosMapa[i][0], pontosMapa[i][1]);
  }
  ctx.closePath();
  ctx.stroke();

  const comprimentoTotal = TOTAL_SEGMENTOS * SEG_TAM;
  const pctVolta = (posZ % comprimentoTotal) / comprimentoTotal;
  const idxPonto = Math.floor(pctVolta * pontosMapa.length) % pontosMapa.length;
  const proxPonto = (idxPonto + 1) % pontosMapa.length;
  const subPct = (pctVolta * pontosMapa.length) % 1;
  const pxMapa = pontosMapa[idxPonto][0] + (pontosMapa[proxPonto][0] - pontosMapa[idxPonto][0]) * subPct;
  const pyMapa = pontosMapa[idxPonto][1] + (pontosMapa[proxPonto][1] - pontosMapa[idxPonto][1]) * subPct;

  ctx.fillStyle = '#00e5ff';
  ctx.beginPath();
  ctx.arc(pxMapa, pyMapa, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Tela Final
  if (corridaFinalizada) {
    ctx.fillStyle = 'rgba(7, 11, 20, 0.88)';
    ctx.fillRect(W / 2 - 220, H / 2 - 80, 440, 160);
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 3;
    ctx.strokeRect(W / 2 - 220, H / 2 - 80, 440, 160);

    ctx.fillStyle = '#00e676';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🏁 CORRIDA FINALIZADA!', W / 2, H / 2 - 30);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(`Posição: ${posCorrida}º lugar | Tempo: ${formatarTempo(tempoMs)}`, W / 2, H / 2 + 6);

    ctx.fillStyle = '#ffd600';
    ctx.font = '14px monospace';
    ctx.fillText('Aperte R para correr novamente', W / 2, H / 2 + 42);
  }
}

reiniciarCorrida();
requestAnimationFrame(atualizar);
