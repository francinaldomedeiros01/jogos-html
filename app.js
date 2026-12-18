let idioma = localStorage.getItem('arcade_lang') || 'pt';

const textosUI = {
  pt: { cartuchos: '📼 Cartuchos', recordes: '🏆 Recordes', atalhos: '⌨️ Atalhos', nav: '▲ / ▼ Escolher jogo', ini: 'Enter Jogar' },
  en: { cartuchos: '📼 Cartridges', recordes: '🏆 High Scores', atalhos: '⌨️ Shortcuts', nav: '▲ / ▼ Choose game', ini: 'Enter Play' },
  es: { cartuchos: '📼 Cartuchos', recordes: '🏆 Récords', atalhos: '⌨️ Atajos', nav: '▲ / ▼ Elegir juego', ini: 'Enter Jugar' }
};

const jogos = [
  { id: 'gta', icone: '🚔', url: 'jogos/gta.html', cor: '#ff6d00', titulo: { pt: 'Pocket GTA', en: 'Pocket GTA', es: 'Pocket GTA' }, desc: { pt: 'Dirija carros, fuja da polícia e cumpra missões!', en: 'Drive cars, escape cops & do missions!', es: '¡Conduce autos, huye de la policía y haz misiones!' } },
  { id: 'corrida', icone: '🏎️', url: 'jogos/corrida.html', cor: '#00e5ff', titulo: { pt: 'Neon Drift 2099', en: 'Neon Drift 2099', es: 'Neon Drift 2099' }, desc: { pt: 'Corrida futurista em 1ª pessoa com loops e turbo!', en: 'Futuristic 1st-person racing with loops & boost!', es: '¡Carreras futuristas en 1ª persona con loops y turbo!' } },
  { id: 'pulo', icone: '🍄', url: 'jogos/pulo.html', cor: '#e53935', titulo: { pt: 'Super Pulo', en: 'Super Jump', es: 'Súper Salto' }, desc: { pt: 'Ilhas, chefões e cavernas!', en: 'Islands, bosses & caves!', es: '¡Islas, jefes y cuevas!' } },
  { id: 'snake', icone: '🐍', url: 'jogos/snake.html', cor: '#43a047', titulo: { pt: 'Snake', en: 'Snake', es: 'Serpiente' }, desc: { pt: 'Coma as maçãs sem bater.', en: 'Eat apples without crashing.', es: 'Come manzanas sin chocar.' } },
  { id: 'espaco', icone: '🚀', url: 'jogos/espaco.html', cor: '#d81b60', titulo: { pt: 'Invasores Espaciais', en: 'Space Invaders', es: 'Invasores Espaciales' }, desc: { pt: 'Planetas, chefões e túnel!', en: 'Planets, bosses & warp tunnel!', es: '¡Planetas, jefes y túnel!' } },
  { id: 'memoria', icone: '🧠', url: 'jogos/memoria.html', cor: '#8e24aa', titulo: { pt: 'Memória Pro', en: 'Memory Pro', es: 'Memoria Pro' }, desc: { pt: 'Níveis crescentes com tempo.', en: 'Growing levels with timer.', es: 'Niveles crecientes con tiempo.' } },
  { id: 'quiz', icone: '❓', url: 'jogos/quiz.html', cor: '#00bfa5', titulo: { pt: 'Quiz Master', en: 'Quiz Master', es: 'Quiz Maestro' }, desc: { pt: 'Perguntas contra o tempo!', en: 'Questions against the clock!', es: '¡Preguntas contra el reloj!' } },
  { id: 'sudoku', icone: '🔢', url: 'jogos/sudoku.html', cor: '#1e88e5', titulo: { pt: 'Sudoku', en: 'Sudoku', es: 'Sudoku' }, desc: { pt: 'Complete a grade 9x9.', en: 'Complete the 9x9 grid.', es: 'Completa la cuadrícula 9x9.' } },
  { id: 'velha', icone: '❌⭕', url: 'jogos/velha.html', cor: '#fdd835', titulo: { pt: 'Jogo da Velha', en: 'Tic-Tac-Toe', es: 'Tres en Raya' }, desc: { pt: 'Desafie o Robô ou amigo.', en: 'Challenge Bot or friend.', es: 'Desafía al Robot o amigo.' } },
  { id: 'minado', icone: '💣', url: 'jogos/minado.html', cor: '#fb8c00', titulo: { pt: 'Campo Minado', en: 'Minesweeper', es: 'Buscaminas' }, desc: { pt: 'Evite todas as bombas.', en: 'Avoid all the bombs.', es: 'Evita todas las bombas.' } },
  { id: 'pong', icone: '🏓', url: 'jogos/pong.html', cor: '#00acc1', titulo: { pt: 'Pong Retrô', en: 'Retro Pong', es: 'Pong Retro' }, desc: { pt: 'Vença a CPU no tênis.', en: 'Beat the CPU at tennis.', es: 'Vence a la CPU al tenis.' } }
];

let indiceAtual = 0;
let demoFrame = 0;

function mudarIdioma(lang, btn) {
  idioma = lang;
  localStorage.setItem('arcade_lang', lang);
  document.querySelectorAll('.btn-lang').forEach(b => b.classList.remove('ativo'));
  if (btn) btn.classList.add('ativo');
  renderizar();
}

function renderizar() {
  const t = textosUI[idioma];
  document.getElementById('lbl-cartuchos').innerText = t.cartuchos;
  document.getElementById('lbl-recordes').innerText = t.recordes;
  document.getElementById('lbl-atalhos').innerText = t.atalhos;
  document.getElementById('lbl-nav').innerHTML = `<strong>${t.nav}</strong>`;
  document.getElementById('lbl-ini').innerHTML = `<strong>${t.ini}</strong>`;

  const jogo = jogos[indiceAtual];
  document.getElementById('carrossel').innerHTML = `
    <div class="cartucho" style="border-color: ${jogo.cor}">
      <h2 style="font-size:1.25rem">${jogo.icone} ${jogo.titulo[idioma]}</h2>
      <p style="font-size:0.8rem">${jogo.desc[idioma]}</p>
    </div>`;

  document.getElementById('indicadores').innerHTML = jogos.map((_, i) =>
    `<span class="ponto ${i === indiceAtual ? 'ativo' : ''}"></span>`
  ).join('');

  document.getElementById('lista-cartuchos').innerHTML = jogos.map((j, i) => `
    <li class="${i === indiceAtual ? 'selecionado' : ''}" onclick="selecionarDireto(${i})">
      <span>${j.icone} ${j.titulo[idioma]}</span>${i === indiceAtual ? '◀' : ''}
    </li>`).join('');
}

const dCvs = document.getElementById('demoCanvas');
const dCtx = dCvs.getContext('2d');

function animarDemo() {
  demoFrame++;
  const W = dCvs.width;
  const H = dCvs.height;
  dCtx.clearRect(0, 0, W, H);
  const id = jogos[indiceAtual].id;

  if (id === 'gta') {
    dCtx.fillStyle = '#1565c0';
    dCtx.fillRect(0, 0, W, 36);
    dCtx.fillStyle = '#ffeb3b';
    dCtx.beginPath();
    dCtx.arc(220, 14, 7, 0, Math.PI * 2);
    dCtx.fill();

    const coresP = ['#e53935', '#00897b', '#fdd835', '#5e35b1', '#fb8c00'];
    for (let i = 0; i < 5; i++) {
      dCtx.fillStyle = coresP[i];
      dCtx.fillRect(15 + i * 48, 16 + (i % 2) * 6, 36, 20 - (i % 2) * 6);
    }

    dCtx.fillStyle = '#263238';
    dCtx.fillRect(0, 36, W, 39);
    const carX = ((demoFrame * 2.5) % (W + 60)) - 30;
    dCtx.fillStyle = '#ff1744';
    dCtx.fillRect(carX, 43, 26, 12);
    dCtx.fillStyle = '#1565c0';
    dCtx.fillRect(carX - 48, 57, 26, 12);
    dCtx.fillStyle = (demoFrame % 10 < 5) ? '#ff1744' : '#00e5ff';
    dCtx.fillRect(carX - 38, 54, 6, 3);

  } else if (id === 'corrida') {
    // Céu pôr do sol cyberpunk 2099
    const gradCeu = dCtx.createLinearGradient(0, 0, 0, 34);
    gradCeu.addColorStop(0, '#070919');
    gradCeu.addColorStop(0.5, '#1d1147');
    gradCeu.addColorStop(0.85, '#b71c1c');
    gradCeu.addColorStop(1, '#ff8f00');
    dCtx.fillStyle = gradCeu;
    dCtx.fillRect(0, 0, W, 34);

    // Sol retrowave gigante no horizonte
    const curva = Math.sin(demoFrame * 0.04) * 24;
    dCtx.fillStyle = '#ff9100';
    dCtx.beginPath();
    dCtx.arc(W / 2 + curva * 0.4, 34, 15, Math.PI, 0);
    dCtx.fill();

    // Silhueta dos prédios com topo neon
    for (let b = 0; b < 7; b++) {
      const bx = 8 + b * 36;
      const bh = 8 + (b % 3) * 5;
      dCtx.fillStyle = '#090d1a';
      dCtx.fillRect(bx, 34 - bh, 26, bh);
      dCtx.fillStyle = b % 2 === 0 ? '#00e5ff' : '#ff6d00';
      dCtx.fillRect(bx, 34 - bh, 26, 1.5);
    }

    // Fundo escuro abaixo do horizonte
    dCtx.fillStyle = '#070b14';
    dCtx.fillRect(0, 34, W, H - 34);

    // Pista 3D em perspectiva com muretas laranjas
    dCtx.fillStyle = '#ff6d00';
    dCtx.beginPath();
    dCtx.moveTo(W / 2 - 26 + curva, 34);
    dCtx.lineTo(W / 2 + 26 + curva, 34);
    dCtx.lineTo(W - 10, H);
    dCtx.lineTo(10, H);
    dCtx.closePath();
    dCtx.fill();

    // Asfalto escuro da pista
    dCtx.fillStyle = '#111724';
    dCtx.beginPath();
    dCtx.moveTo(W / 2 - 21 + curva, 34);
    dCtx.lineTo(W / 2 + 21 + curva, 34);
    dCtx.lineTo(W - 18, H);
    dCtx.lineTo(18, H);
    dCtx.closePath();
    dCtx.fill();

    // Trilhos superiores neon ciano
    dCtx.strokeStyle = '#00e5ff';
    dCtx.lineWidth = 1.5;
    dCtx.beginPath();
    dCtx.moveTo(W / 2 - 24 + curva, 34);
    dCtx.lineTo(14, H);
    dCtx.moveTo(W / 2 + 24 + curva, 34);
    dCtx.lineTo(W - 14, H);
    dCtx.stroke();

    // Faixa central tracejada animada
    dCtx.strokeStyle = '#80d8ff';
    dCtx.setLineDash([5, 5]);
    dCtx.lineDashOffset = -(demoFrame * 2.5) % 10;
    dCtx.beginPath();
    dCtx.moveTo(W / 2 + curva, 34);
    dCtx.lineTo(W / 2, H);
    dCtx.stroke();
    dCtx.setLineDash([]);

    // Arco de Loop neon passando pela pista
    const loopProgresso = (demoFrame % 90) / 90;
    const loopY = 34 + loopProgresso * 26;
    const loopRaio = 16 + loopProgresso * 34;
    dCtx.strokeStyle = 'rgba(255, 109, 0, 0.85)';
    dCtx.lineWidth = 2.5;
    dCtx.beginPath();
    dCtx.arc(W / 2 + curva * (1 - loopProgresso), loopY, loopRaio, Math.PI, 0);
    dCtx.stroke();

    // Carro rival à frente com escapamento azul
    const rivalX = W / 2 + curva * 0.65 - 12;
    const rivalY = 42;
    dCtx.fillStyle = '#ff1744';
    dCtx.fillRect(rivalX - 10, rivalY - 5, 20, 6);
    dCtx.fillStyle = '#00e5ff';
    dCtx.fillRect(rivalX - 6, rivalY, 4, 2);
    dCtx.fillRect(rivalX + 2, rivalY, 4, 2);

    // Cockpit em 1ª pessoa (painel + volante)
    dCtx.fillStyle = '#0b0f17';
    dCtx.fillRect(0, H - 15, W, 15);
    dCtx.strokeStyle = '#00e5ff';
    dCtx.lineWidth = 1.5;
    dCtx.beginPath();
    dCtx.moveTo(0, H - 15);
    dCtx.lineTo(W, H - 15);
    dCtx.stroke();

    // Volante girando com a curva
    dCtx.save();
    dCtx.translate(W * 0.36, H - 3);
    dCtx.rotate(curva * 0.015);
    dCtx.strokeStyle = '#263238';
    dCtx.lineWidth = 3;
    dCtx.beginPath();
    dCtx.arc(0, 0, 12, Math.PI, 0);
    dCtx.stroke();
    dCtx.restore();

  } else if (id === 'pulo') {
    dCtx.fillStyle = '#1e88e5';
    dCtx.fillRect(0, 0, W, H);
    dCtx.fillStyle = '#c84c0c';
    dCtx.fillRect(0, 62, W, 13);
    dCtx.fillStyle = '#43a047';
    dCtx.fillRect(0, 59, W, 5);

    const canoX = W - ((demoFrame * 2.8) % (W + 40));
    dCtx.fillStyle = '#2e7d32';
    dCtx.fillRect(canoX, 41, 16, 18);
    dCtx.fillStyle = '#fdd835';
    dCtx.beginPath();
    dCtx.arc(canoX + 8, 22, 4.5, 0, Math.PI * 2);
    dCtx.fill();

    const puloY = (canoX > 35 && canoX < 105) ? Math.sin(((canoX - 35) / 70) * Math.PI) * 30 : 0;
    const py = 41 - puloY;
    dCtx.fillStyle = '#e53935';
    dCtx.fillRect(62, py, 12, 4);
    dCtx.fillStyle = '#ffcc80';
    dCtx.fillRect(63, py + 4, 10, 5);
    dCtx.fillStyle = '#1565c0';
    dCtx.fillRect(63, py + 9, 10, 9);
  } else if (id === 'snake') {
    const ciclo = demoFrame % 120;
    const headX = 30 + (ciclo * 1.7);
    for (let i = 0; i < 6; i++) {
      dCtx.fillStyle = i === 0 ? '#00e676' : '#69f0ae';
      const sy = 36 + Math.sin((demoFrame - i * 4) * 0.14) * 14;
      dCtx.fillRect(headX - i * 9, sy, 7, 7);
    }
    if (ciclo < 95) {
      dCtx.fillStyle = '#ff5252';
      dCtx.beginPath();
      dCtx.arc(195, 38, 5, 0, Math.PI * 2);
      dCtx.fill();
    }
  } else if (id === 'espaco') {
    dCtx.fillStyle = '#ffffff';
    for (let s = 0; s < 12; s++) {
      dCtx.fillRect((s * 47) % W, (s * 19 + demoFrame) % H, 1.5, 1.5);
    }
    const naveX = 120 + Math.sin(demoFrame * 0.05) * 75;
    dCtx.fillStyle = '#eceff1';
    dCtx.beginPath();
    dCtx.moveTo(naveX + 10, 52);
    dCtx.lineTo(naveX, 68);
    dCtx.lineTo(naveX + 20, 68);
    dCtx.fill();
    dCtx.fillStyle = '#00e5ff';
    dCtx.fillRect(naveX + 8.5, 52 - ((demoFrame * 4) % 48), 3, 8);
    for (let c = 0; c < 4; c++) {
      dCtx.fillStyle = c % 2 === 0 ? '#ff1744' : '#d500f9';
      dCtx.fillRect(45 + c * 48 + Math.cos(demoFrame * 0.04) * 15, 10, 20, 11);
    }
    dCtx.fillStyle = '#6d4c41';
    dCtx.beginPath();
    dCtx.arc(215, (demoFrame * 1.5) % H, 6, 0, Math.PI * 2);
    dCtx.fill();
  } else if (id === 'memoria') {
    const simbolos = ['🚀', '🍕', '🚀', '💎', '🍕', '💎'];
    const etapa = Math.floor(demoFrame / 35) % 4;
    for (let i = 0; i < 6; i++) {
      const cx = 24 + i * 37;
      const aberta = (etapa === 1 && (i === 0 || i === 2)) ||
                     (etapa === 2 && (i === 0 || i === 2 || i === 1 || i === 4)) ||
                     (etapa === 3);
      dCtx.fillStyle = aberta ? '#2c2c3a' : '#8e24aa';
      dCtx.fillRect(cx, 18, 30, 38);
      if (aberta) {
        dCtx.font = '15px sans-serif';
        dCtx.textAlign = 'center';
        dCtx.fillText(simbolos[i], cx + 15, 42);
      }
    }
  } else if (id === 'quiz') {
    dCtx.fillStyle = '#252536';
    dCtx.fillRect(20, 8, 220, 20);
    dCtx.fillStyle = '#fff';
    dCtx.font = 'bold 10px sans-serif';
    dCtx.textAlign = 'center';
    dCtx.fillText('2⁵ = ?   [ 16 ]   [ 32 ]', 130, 21);
    const acertou = (demoFrame % 80) > 40;
    dCtx.fillStyle = '#37474f';
    dCtx.fillRect(35, 34, 85, 18);
    dCtx.fillStyle = acertou ? '#00e676' : '#37474f';
    dCtx.fillRect(140, 34, 85, 18);
    const tempoPct = 1 - ((demoFrame % 80) / 80);
    dCtx.fillStyle = tempoPct > 0.35 ? '#00bfa5' : '#ff5252';
    dCtx.fillRect(20, 60, 220 * tempoPct, 6);
  } else if (id === 'sudoku') {
    const nums = ['5', '3', '4', '6', '7', '2', '1', '9', '8', '4', '2', '5', '9', '6', '1', '3'];
    const revelados = Math.floor(demoFrame / 15) % 17;
    for (let i = 0; i < 16; i++) {
      const r = Math.floor(i / 4);
      const c = i % 4;
      const gx = 92 + c * 19;
      const gy = 4 + r * 17;
      dCtx.strokeStyle = '#1e88e5';
      dCtx.strokeRect(gx, gy, 19, 17);
      if (i < revelados) {
        dCtx.fillStyle = i % 3 === 0 ? '#03dac6' : '#fff';
        dCtx.font = 'bold 10px sans-serif';
        dCtx.textAlign = 'center';
        dCtx.fillText(nums[i], gx + 9.5, gy + 12);
      }
    }
  } else if (id === 'velha') {
    dCtx.strokeStyle = '#fdd835';
    dCtx.lineWidth = 2;
    for (let i = 1; i <= 2; i++) {
      dCtx.beginPath();
      dCtx.moveTo(94 + i * 24, 6);
      dCtx.lineTo(94 + i * 24, 69);
      dCtx.moveTo(94, 6 + i * 21);
      dCtx.lineTo(166, 6 + i * 21);
      dCtx.stroke();
    }
    const jogadas = [
      { idx: 4, s: 'X', cor: '#00e5ff' },
      { idx: 0, s: 'O', cor: '#ff5252' },
      { idx: 2, s: 'X', cor: '#00e5ff' },
      { idx: 6, s: 'X', cor: '#00e5ff' }
    ];
    const passo = Math.floor(demoFrame / 25) % 5;
    dCtx.font = 'bold 13px sans-serif';
    dCtx.textAlign = 'center';
    for (let j = 0; j < passo; j++) {
      const item = jogadas[j];
      const cx = 106 + (item.idx % 3) * 24;
      const cy = 21 + Math.floor(item.idx / 3) * 21;
      dCtx.fillStyle = item.cor;
      dCtx.fillText(item.s, cx, cy);
    }
  } else if (id === 'minado') {
    const itens = ['1', '', '1', '🚩', '1', '1', '2', '2', '2', '1', '0', '1', '💣', '1', '0'];
    const passo = Math.floor(demoFrame / 18) % 16;
    for (let i = 0; i < 15; i++) {
      const c = i % 5;
      const r = Math.floor(i / 5);
      const bx = 75 + c * 22;
      const by = 8 + r * 20;
      const aberto = i < passo;
      dCtx.fillStyle = aberto ? '#2c2c3a' : '#fb8c00';
      dCtx.fillRect(bx, by, 20, 18);
      if (aberto && itens[i]) {
        dCtx.fillStyle = '#fff';
        dCtx.font = 'bold 10px sans-serif';
        dCtx.textAlign = 'center';
        dCtx.fillText(itens[i], bx + 10, by + 13);
      }
    }
  } else if (id === 'pong') {
    const bx = 130 + Math.sin(demoFrame * 0.055) * 105;
    const by = 37 + Math.cos(demoFrame * 0.085) * 24;
    dCtx.fillStyle = '#03dac6';
    dCtx.fillRect(14, by - 12, 5, 24);
    dCtx.fillStyle = '#bb86fc';
    dCtx.fillRect(W - 19, by - 12, 5, 24);
    dCtx.fillStyle = '#fff';
    dCtx.beginPath();
    dCtx.arc(bx, by, 4.5, 0, Math.PI * 2);
    dCtx.fill();
  }

  requestAnimationFrame(animarDemo);
}

function selecionarDireto(i) {
  indiceAtual = i;
  renderizar();
}

function mudarJogo(dir) {
  indiceAtual = (indiceAtual + dir + jogos.length) % jogos.length;
  renderizar();
}

function iniciarJogo() {
  window.location.href = jogos[indiceAtual].url;
}

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp') {
    e.preventDefault();
    mudarJogo(-1);
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    mudarJogo(1);
  }
  if (e.key === 'Enter') {
    iniciarJogo();
  }
});

['pulo', 'snake', 'espaco', 'quiz'].forEach(id => {
  const el = document.getElementById(`rec-${id}`);
  if (el) {
    el.innerText = (localStorage.getItem(`rec_${id}`) || 0) + ' pts';
  }
});

const elCorrida = document.getElementById('rec-corrida');
const recCorridaMs = parseInt(localStorage.getItem('rec_corrida') || '0', 10);
if (elCorrida && recCorridaMs > 0) {
  const min = Math.floor(recCorridaMs / 60000);
  const seg = Math.floor((recCorridaMs % 60000) / 1000);
  elCorrida.innerText = `${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}s`;
}

setInterval(() => {
  document.getElementById('relogio').innerText = new Date().toTimeString().slice(0, 5);
}, 1000);

renderizar();
animarDemo();
