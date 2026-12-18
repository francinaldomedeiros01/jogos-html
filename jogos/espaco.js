const cvs = document.getElementById('espacoCanvas');
const ctx = cvs.getContext('2d');

const planetasConfig = [
    {
        nome: 'Marte', icone: '🔴', fundo: '#0b0510', nebulosa: 'rgba(213, 0, 0, 0.14)', corTunel: '#ff5252',
        coresNaves: ['#ff1744', '#ff9100'], tipoBoss: 'nave_mae', bossNome: 'Encouraçado Marciano', bossCor: '#d50000'
    },
    {
        nome: 'Saturno', icone: '🪐', fundo: '#050b18', nebulosa: 'rgba(0, 229, 255, 0.14)', corTunel: '#00e5ff',
        coresNaves: ['#00b0ff', '#1de9b6'], tipoBoss: 'dragao_gelo', bossNome: 'Dragão dos Anéis', bossCor: '#00bfa5'
    },
    {
        nome: 'Nebulosa', icone: '🦇', fundo: '#11041a', nebulosa: 'rgba(213, 0, 249, 0.16)', corTunel: '#e040fb',
        coresNaves: ['#d500f9', '#ff4081'], tipoBoss: 'morcego', bossNome: 'Morcego Infernal', bossCor: '#6a1b9a'
    },
    {
        nome: 'Draconis', icone: '🐉', fundo: '#170404', nebulosa: 'rgba(255, 109, 0, 0.18)', corTunel: '#ffd600',
        coresNaves: ['#ff3d00', '#ffd600'], tipoBoss: 'dragao_supremo', bossNome: 'Dragão das Ilusões', bossCor: '#ff6d00'
    }
];

let planetasLiberados = parseInt(localStorage.getItem('planetas_lib') || '0', 10);
let planetaAtual = 0;
let velBase = 2.3;
let chanceTiroInimigo = 0.032;

let pontos = 0;
let vidas = 3;
let recorde = parseInt(localStorage.getItem('rec_espaco') || '0', 10);
document.getElementById('recorde').innerText = recorde;

let frame = 0;
let modoTunel = false;
let timerTunel = 0;
let ativo = true;
let shakeTela = 0;

const nave = { x: 205, y: 390, w: 48, h: 42, invul: 0 };
const teclas = { esq: false, dir: false };

const estrelas = Array.from({ length: 65 }, () => ({
    x: Math.random() * cvs.width,
    y: Math.random() * cvs.height,
    vel: 0.5 + Math.random() * 2.5,
    tam: Math.random() * 2.2 + 0.8
}));

let tiros = [];
let tirosInimigos = [];
let inimigos = [];
let pedras = [];
let particulas = [];
let clonesBoss = [];
let dirEsquadrao = 1;
let boss = null;

function mostrarBanner(texto, tipo = 'ok', duracao = 2500) {
    const b = document.getElementById('msg-espaco');
    b.innerText = texto;
    b.className = tipo === 'erro' ? 'banner-status erro' : 'banner-status';
    if (duracao > 0) setTimeout(() => b.classList.add('oculto'), duracao);
}

function atualizarMenuPlanetas() {
    planetasConfig.forEach((p, i) => {
        const btn = document.getElementById(`btn-p-${i}`);
        btn.disabled = i > planetasLiberados;
        btn.innerText = (i > planetasLiberados ? '🔒 ' : p.icone + ' ') + p.nome;
        btn.classList.toggle('ativo', i === planetaAtual);
    });
}

function setDif(vel, tiro, btn) {
    velBase = vel;
    chanceTiroInimigo = tiro;
    document.querySelectorAll('.seletor-dificuldade button').forEach(b => b.classList.remove('ativo'));
    btn.classList.add('ativo');
    reiniciarPlaneta();
}

function selecionarPlaneta(idx) {
    if (idx <= planetasLiberados) {
        planetaAtual = idx;
        iniciarPlaneta(true);
    }
}

function reiniciarPlaneta() {
    vidas = 3;
    pontos = 0;
    atualizarHUD();
    iniciarPlaneta(false);
}

function iniciarPlaneta(comTunel = false) {
    const cfg = planetasConfig[planetaAtual];
    document.getElementById('nome-planeta').innerText = cfg.nome;
    document.getElementById('onda-txt').innerText = planetaAtual + 1;
    document.getElementById('msg-espaco').classList.add('oculto');

    nave.x = cvs.width / 2 - nave.w / 2;
    nave.invul = 0;
    tiros = [];
    tirosInimigos = [];
    pedras = [];
    clonesBoss = [];
    boss = null;
    ativo = true;

    if (comTunel) {
        modoTunel = true;
        timerTunel = 110;
        mostrarBanner(`🌀 Túnel Hiperespacial: Rumo a ${cfg.nome}...`, 'ok', 1800);
    } else {
        modoTunel = false;
    }

    criarEsquadrao(cfg);
    atualizarMenuPlanetas();
}

function criarEsquadrao(cfg) {
    inimigos = [];
    const linhas = 3 + Math.min(planetaAtual, 2); // Aumenta fileiras nos planetas avançados
    for (let r = 0; r < linhas; r++) {
        for (let c = 0; c < 6; c++) {
            inimigos.push({
                x: 38 + c * 62,
                y: 48 + r * 38,
                w: 36,
                h: 26,
                hp: r === 0 && planetaAtual >= 1 ? 2 : 1, // Linha de frente blindada
                cor: cfg.coresNaves[r % cfg.coresNaves.length],
                vivo: true,
                mergulhando: false,
                vyMergulho: 0
            });
        }
    }
}

function invocarBoss() {
    const cfg = planetasConfig[planetaAtual];
    boss = {
        x: cvs.width / 2 - 60,
        y: 52,
        w: 120,
        h: 68,
        hp: 18 + planetaAtual * 4,
        maxHp: 18 + planetaAtual * 4,
        vx: velBase * 1.15,
        tipo: cfg.tipoBoss,
        cor: cfg.bossCor,
        nome: cfg.bossNome,
        invul: 0,
        cooldownPoder: 120
    };
    mostrarBanner(`⚠️ CHEFÃO: ${cfg.bossNome} surgiu!`, 'erro', 2500);
}

function atirar() {
    if (!ativo || modoTunel || tiros.length >= 5) return;
    tiros.push({ x: nave.x + nave.w / 2 - 2, y: nave.y - 8, w: 4, h: 16 });
}

function criarExplosao(x, y, cor, qtd = 14) {
    for (let i = 0; i < qtd; i++) {
        particulas.push({
            x, y,
            vx: (Math.random() - 0.5) * 7,
            vy: (Math.random() - 0.5) * 7,
            vida: 22,
            cor
        });
    }
}

// Controles Teclado (Seta para cima, W ou Espaço disparam)
document.addEventListener('keydown', e => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code) || ['ArrowLeft', 'ArrowRight', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
    }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') teclas.esq = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') teclas.dir = true;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.code === 'Space') atirar();
});

document.addEventListener('keyup', e => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') teclas.esq = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') teclas.dir = false;
});

document.getElementById('btn-esq').addEventListener('touchstart', e => { e.preventDefault(); teclas.esq = true; });
document.getElementById('btn-esq').addEventListener('touchend', e => { e.preventDefault(); teclas.esq = false; });
document.getElementById('btn-dir').addEventListener('touchstart', e => { e.preventDefault(); teclas.dir = true; });
document.getElementById('btn-dir').addEventListener('touchend', e => { e.preventDefault(); teclas.dir = false; });
document.getElementById('btn-tiro').addEventListener('touchstart', e => { e.preventDefault(); atirar(); });
document.getElementById('btn-tiro').addEventListener('mousedown', atirar);

function atingirJogador() {
    if (nave.invul > 0 || !ativo) return;
    vidas--;
    nave.invul = 80;
    shakeTela = 12;
    criarExplosao(nave.x + 24, nave.y + 20, '#ff1744', 20);
    atualizarHUD();

    if (vidas <= 0) {
        ativo = false;
        mostrarBanner(`💥 Nave destruída! Pontuação final: ${pontos} pts`, 'erro', 0);
    }
}

// Desenha os Corações na Tela (some 1 a cada hit)
function desenharCoracoes() {
    for (let i = 0; i < 3; i++) {
        const cx = 22 + i * 28;
        const cy = 22;
        ctx.save();
        ctx.fillStyle = i < vidas ? '#ff1744' : 'rgba(255, 255, 255, 0.15)';
        ctx.beginPath();
        ctx.moveTo(cx, cy + 5);
        ctx.bezierCurveTo(cx, cy - 2, cx - 10, cy - 2, cx - 10, cy + 5);
        ctx.bezierCurveTo(cx - 10, cy + 11, cx, cy + 16, cx, cy + 19);
        ctx.bezierCurveTo(cx, cy + 16, cx + 10, cy + 11, cx + 10, cy + 5);
        ctx.bezierCurveTo(cx + 10, cy - 2, cx, cy - 2, cx, cy + 5);
        ctx.fill();
        ctx.restore();
    }
}

// Nave com Realismo Metálico, Sombreamento 3D e Turbinas
function desenharNaveJogador() {
    if (nave.invul > 0 && nave.invul % 8 < 4) return;
    const cx = nave.x + nave.w / 2;

    // Chamas das 2 turbinas
    const chama = 12 + Math.sin(frame * 0.7) * 6;
    ctx.fillStyle = '#ff6d00';
    ctx.beginPath();
    ctx.moveTo(cx - 12, nave.y + 38); ctx.lineTo(cx - 8, nave.y + 38 + chama); ctx.lineTo(cx - 4, nave.y + 38);
    ctx.moveTo(cx + 4, nave.y + 38); ctx.lineTo(cx + 8, nave.y + 38 + chama); ctx.lineTo(cx + 12, nave.y + 38);
    ctx.fill();

    // Canhões nas pontas das asas
    ctx.fillStyle = '#ff1744';
    ctx.fillRect(nave.x + 2, nave.y + 22, 4, 14);
    ctx.fillRect(nave.x + nave.w - 6, nave.y + 22, 4, 14);

    // Asas com gradiente metálico
    const gradAsa = ctx.createLinearGradient(nave.x, 0, nave.x + nave.w, 0);
    gradAsa.addColorStop(0, '#37474f');
    gradAsa.addColorStop(0.5, '#78909c');
    gradAsa.addColorStop(1, '#37474f');
    ctx.fillStyle = gradAsa;
    ctx.beginPath();
    ctx.moveTo(cx, nave.y + 6);
    ctx.lineTo(nave.x, nave.y + 38);
    ctx.lineTo(nave.x + nave.w, nave.y + 38);
    ctx.closePath();
    ctx.fill();

    // Fuselagem central 3D
    const gradCorpo = ctx.createLinearGradient(cx - 11, 0, cx + 11, 0);
    gradCorpo.addColorStop(0, '#b0bec5');
    gradCorpo.addColorStop(0.5, '#ffffff');
    gradCorpo.addColorStop(1, '#90a4ae');
    ctx.fillStyle = gradCorpo;
    ctx.beginPath();
    ctx.moveTo(cx, nave.y);
    ctx.lineTo(cx - 11, nave.y + 40);
    ctx.lineTo(cx + 11, nave.y + 40);
    ctx.closePath();
    ctx.fill();

    // Cabine de vidro com reflexo
    ctx.fillStyle = '#00b0ff';
    ctx.beginPath();
    ctx.ellipse(cx, nave.y + 18, 4.5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e1f5fe';
    ctx.beginPath();
    ctx.ellipse(cx - 1.5, nave.y + 15, 1.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
}

function desenharNaveInimiga(inv) {
    const cx = inv.x + inv.w / 2;
    ctx.fillStyle = inv.cor;
    ctx.beginPath();
    ctx.moveTo(inv.x, inv.y + 6);
    ctx.lineTo(inv.x + inv.w, inv.y + 6);
    ctx.lineTo(cx, inv.y + inv.h);
    ctx.closePath();
    ctx.fill();

    // Escudo visual se tiver HP > 1
    if (inv.hp > 1) {
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 2;
        ctx.strokeRect(inv.x - 2, inv.y + 2, inv.w + 4, inv.h);
    }

    ctx.fillStyle = '#111';
    ctx.fillRect(cx - 6, inv.y + 8, 12, 6);
    ctx.fillStyle = '#fff';
    ctx.fillRect(cx - 4, inv.y + 9, 3, 3);
    ctx.fillRect(cx + 1, inv.y + 9, 3, 3);
}

function desenharPedra(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    const grad = ctx.createRadialGradient(-p.r * 0.3, -p.r * 0.3, 2, 0, 0, p.r);
    grad.addColorStop(0, '#8d6e63');
    grad.addColorStop(1, '#3e2723');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.arc(-p.r * 0.3, -p.r * 0.2, p.r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p.r * 0.35, p.r * 0.25, p.r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function desenharModeloBoss(b, ehClone = false) {
    const pisca = !ehClone && b.invul % 4 > 1;
    const cx = b.x + b.w / 2;
    ctx.save();
    if (ehClone) ctx.globalAlpha = 0.72;

    if (b.tipo === 'morcego') {
        // Morcego Gigante com asas articuladas
        const bater = Math.sin(frame * 0.3) * 18;
        ctx.fillStyle = pisca ? '#fff' : b.cor;
        ctx.beginPath();
        ctx.moveTo(cx, b.y + 25);
        ctx.lineTo(b.x - 28, b.y + 8 + bater);
        ctx.lineTo(b.x + 12, b.y + 52);
        ctx.moveTo(cx, b.y + 25);
        ctx.lineTo(b.x + b.w + 28, b.y + 8 + bater);
        ctx.lineTo(b.x + b.w - 12, b.y + 52);
        ctx.fill();

        // Corpo, orelhas pontudas e presas
        ctx.beginPath();
        ctx.arc(cx, b.y + 34, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx - 16, b.y + 18);
        ctx.lineTo(cx - 20, b.y);
        ctx.lineTo(cx - 6, b.y + 14);
        ctx.moveTo(cx + 16, b.y + 18);
        ctx.lineTo(cx + 20, b.y);
        ctx.lineTo(cx + 6, b.y + 14);
        ctx.fill();

        ctx.fillStyle = '#ffeb3b';
        ctx.fillRect(cx - 11, b.y + 26, 6, 6);
        ctx.fillRect(cx + 5, b.y + 26, 6, 6);
    } else if (b.tipo === 'dragao_gelo' || b.tipo === 'dragao_supremo') {
        const asa = Math.sin(frame * 0.22) * 18;
        ctx.fillStyle = pisca ? '#fff' : b.cor;
        ctx.beginPath();
        ctx.moveTo(cx, b.y + 25);
        ctx.lineTo(b.x - 25, b.y + 5 + asa);
        ctx.lineTo(b.x + 15, b.y + 50);
        ctx.moveTo(cx, b.y + 25);
        ctx.lineTo(b.x + b.w + 25, b.y + 5 + asa);
        ctx.lineTo(b.x + b.w - 15, b.y + 50);
        ctx.fill();

        ctx.fillRect(cx - 22, b.y + 10, 44, 52);
        ctx.fillStyle = '#ffd600';
        ctx.fillRect(cx - 18, b.y, 6, 12);
        ctx.fillRect(cx + 12, b.y, 6, 12);
        ctx.fillStyle = '#ff1744';
        ctx.fillRect(cx - 12, b.y + 22, 7, 7);
        ctx.fillRect(cx + 5, b.y + 22, 7, 7);
    } else {
        ctx.fillStyle = pisca ? '#fff' : b.cor;
        ctx.beginPath();
        ctx.ellipse(cx, b.y + 35, 60, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#00e5ff';
        ctx.beginPath();
        ctx.arc(cx, b.y + 22, 22, Math.PI, 0);
        ctx.fill();
    }

    if (!ehClone) {
        ctx.fillStyle = '#000';
        ctx.fillRect(b.x, b.y - 14, b.w, 8);
        ctx.fillStyle = '#00e676';
        ctx.fillRect(b.x + 1, b.y - 13, (b.w - 2) * (b.hp / b.maxHp), 6);
    }
    ctx.restore();
}

function atualizar() {
    frame++;
    const cfg = planetasConfig[planetaAtual];

    ctx.save();
    if (shakeTela > 0) {
        shakeTela--;
        ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    }

    // Fundo + Nebulosa realista
    ctx.fillStyle = cfg.fundo;
    ctx.fillRect(0, 0, cvs.width, cvs.height);
    const gradNeb = ctx.createRadialGradient(cvs.width / 2, 160, 20, cvs.width / 2, 160, 240);
    gradNeb.addColorStop(0, cfg.nebulosa);
    gradNeb.addColorStop(1, 'transparent');
    ctx.fillStyle = gradNeb;
    ctx.fillRect(0, 0, cvs.width, cvs.height);

    if (modoTunel) {
        timerTunel--;
        ctx.strokeStyle = cfg.corTunel;
        ctx.lineWidth = 2;
        for (let i = 1; i <= 6; i++) {
            const raio = (frame * 6 + i * 45) % 280;
            ctx.beginPath();
            ctx.arc(cvs.width / 2, cvs.height / 2, raio, 0, Math.PI * 2);
            ctx.stroke();
        }
        desenharNaveJogador();
        desenharCoracoes();
        ctx.restore();
        if (timerTunel <= 0) modoTunel = false;
        return requestAnimationFrame(atualizar);
    }

    ctx.fillStyle = '#ffffff';
    estrelas.forEach(s => {
        s.y += s.vel;
        if (s.y > cvs.height) {
            s.y = 0;
            s.x = Math.random() * cvs.width;
        }
        ctx.fillRect(s.x, s.y, s.tam, s.tam);
    });

    desenharCoracoes();

    if (!ativo) {
        ctx.restore();
        return requestAnimationFrame(atualizar);
    }

    if (nave.invul > 0) nave.invul--;
    if (teclas.esq && nave.x > 8) nave.x -= 5.2;
    if (teclas.dir && nave.x < cvs.width - nave.w - 8) nave.x += 5.2;

    desenharNaveJogador();

    // Asteroides
    if (Math.random() < 0.02 && pedras.length < 4) {
        pedras.push({
            x: 20 + Math.random() * (cvs.width - 40),
            y: -25,
            r: 12 + Math.random() * 10,
            vy: 2.2 + Math.random() * 2,
            rot: 0,
            vRot: (Math.random() - 0.5) * 0.08,
            hp: 2
        });
    }

    for (let pi = pedras.length - 1; pi >= 0; pi--) {
        const p = pedras[pi];
        p.y += p.vy;
        p.rot += p.vRot;
        desenharPedra(p);

        if (Math.hypot(nave.x + 24 - p.x, nave.y + 20 - p.y) < p.r + 16) {
            pedras.splice(pi, 1);
            atingirJogador();
            continue;
        }
        if (p.y > cvs.height + 30) pedras.splice(pi, 1);
    }

    // Tiros do Jogador
    ctx.fillStyle = '#00e5ff';
    for (let ti = tiros.length - 1; ti >= 0; ti--) {
        const t = tiros[ti];
        t.y -= 8.5;
        ctx.fillRect(t.x, t.y, t.w, t.h);

        let acertou = false;

        for (let pi = pedras.length - 1; pi >= 0; pi--) {
            const p = pedras[pi];
            if (Math.hypot(t.x - p.x, t.y - p.y) < p.r + 4) {
                p.hp--;
                acertou = true;
                if (p.hp <= 0) {
                    criarExplosao(p.x, p.y, '#8d6e63');
                    pedras.splice(pi, 1);
                    pontos += 5;
                    atualizarHUD();
                }
                break;
            }
        }
        if (acertou) {
            tiros.splice(ti, 1);
            continue;
        }

        for (let ii = 0; ii < inimigos.length; ii++) {
            const inv = inimigos[ii];
            if (inv.vivo && t.x > inv.x && t.x < inv.x + inv.w && t.y > inv.y && t.y < inv.y + inv.h) {
                inv.hp--;
                acertou = true;
                if (inv.hp <= 0) {
                    inv.vivo = false;
                    criarExplosao(inv.x + 18, inv.y + 13, inv.cor);
                    pontos += 15;
                    atualizarHUD();
                }
                break;
            }
        }
        if (acertou) {
            tiros.splice(ti, 1);
            continue;
        }

        // Acertar Clones ilusórios do Boss
        for (let ci = clonesBoss.length - 1; ci >= 0; ci--) {
            const cl = clonesBoss[ci];
            if (t.x > cl.x && t.x < cl.x + cl.w && t.y > cl.y && t.y < cl.y + cl.h) {
                criarExplosao(cl.x + 60, cl.y + 30, '#ffd600', 10);
                clonesBoss.splice(ci, 1);
                acertou = true;
                break;
            }
        }
        if (acertou) {
            tiros.splice(ti, 1);
            continue;
        }

        // Acertar Chefão Principal
        if (boss && t.x > boss.x && t.x < boss.x + boss.w && t.y > boss.y && t.y < boss.y + boss.h) {
            boss.hp--;
            boss.invul = 12;
            acertou = true;
            criarExplosao(t.x, t.y, '#ffd600', 8);
            pontos += 20;
            atualizarHUD();

            if (boss.hp <= 0) {
                criarExplosao(boss.x + 60, boss.y + 30, boss.cor, 30);
                pontos += 300;
                atualizarHUD();
                const nomeDerrotado = boss.nome;
                boss = null;
                clonesBoss = [];

                if (planetaAtual === planetasLiberados && planetasLiberados < planetasConfig.length - 1) {
                    planetasLiberados++;
                    localStorage.setItem('planetas_lib', planetasLiberados);
                }

                mostrarBanner(`🏆 ${nomeDerrotado} destruído! Planeta conquistado!`, 'ok', 2200);
                setTimeout(() => {
                    planetaAtual = (planetaAtual + 1) % planetasConfig.length;
                    iniciarPlaneta(true);
                }, 2200);
            }
        }

        if (acertou || t.y < -10) tiros.splice(ti, 1);
    }

    // Esquadrão Inimigo + Mergulho Kamikaze
    let baterBorda = false;
    inimigos.forEach(inv => {
        if (!inv.vivo) return;

        if (!inv.mergulhando) {
            inv.x += velBase * dirEsquadrao;
            if (inv.x <= 10 || inv.x + inv.w >= cvs.width - 10) baterBorda = true;
            if (planetaAtual >= 1 && Math.random() < 0.0008) {
                inv.mergulhando = true;
                inv.vyMergulho = 3.8;
            }
        } else {
            inv.y += inv.vyMergulho;
            inv.x += Math.sin(frame * 0.1) * 2.5;
            if (inv.y > cvs.height) inv.y = 48;
        }

        desenharNaveInimiga(inv);

        if (Math.random() < chanceTiroInimigo * 0.12 && tirosInimigos.length < 6) {
            tirosInimigos.push({ x: inv.x + inv.w / 2, y: inv.y + inv.h, vx: 0, vy: 4.3, tipo: 'laser' });
        }
        if (inv.y + inv.h >= nave.y && inv.x + inv.w > nave.x && inv.x < nave.x + nave.w) {
            inv.vivo = false;
            atingirJogador();
        }
    });

    if (baterBorda) {
        dirEsquadrao *= -1;
        inimigos.forEach(inv => {
            if (!inv.mergulhando) inv.y += 12;
        });
    }

    if (inimigos.every(inv => !inv.vivo) && !boss && ativo) {
        invocarBoss();
    }

    // Atualizar Chefão e seus Poderes Especiais
    if (boss) {
        boss.x += boss.vx;
        if (boss.x <= 15 || boss.x + boss.w >= cvs.width - 15) boss.vx *= -1;
        if (boss.invul > 0) boss.invul--;
        boss.cooldownPoder--;

        desenharModeloBoss(boss, false);

        // Poder Especial de Multiplicação (Chefão 4 ou quando HP <= 50%)
        if (
            boss.cooldownPoder <= 0 &&
            clonesBoss.length < 2 &&
            (boss.tipo === 'dragao_supremo' || boss.hp <= boss.maxHp / 2)
        ) {
            boss.cooldownPoder = 260;
            clonesBoss.push({
                x: Math.max(20, Math.min(cvs.width - 140, boss.x + (Math.random() > 0.5 ? 110 : -110))),
                y: boss.y + 45,
                w: boss.w,
                h: boss.h,
                vx: -boss.vx,
                tipo: boss.tipo,
                cor: boss.cor
            });
            mostrarBanner(`🌀 ${boss.nome} usou MULTIPLICAÇÃO!`, 'erro', 1600);
        }

        // Ataques específicos de cada Chefão
        if (Math.random() < chanceTiroInimigo * 1.4 && tirosInimigos.length < 8) {
            const bx = boss.x + boss.w / 2;
            const by = boss.y + boss.h;

            if (boss.tipo === 'morcego') {
                tirosInimigos.push({ x: bx, y: by, vx: (Math.random() - 0.5) * 1.5, vy: 5.2, tipo: 'fogo' });
            } else if (boss.tipo === 'dragao_gelo') {
                const ang = Math.atan2(nave.y - by, (nave.x + 24) - bx);
                tirosInimigos.push({ x: bx, y: by, vx: Math.cos(ang) * 4.2, vy: Math.sin(ang) * 4.2, tipo: 'gelo' });
            } else if (boss.tipo === 'dragao_supremo') {
                [-1.8, 0, 1.8].forEach(vx => {
                    tirosInimigos.push({ x: bx, y: by, vx, vy: 5.0, tipo: 'fogo' });
                });
            } else {
                tirosInimigos.push({ x: bx, y: by, vx: 0, vy: 5.4, tipo: 'plasma' });
            }
        }
    }
    // Atualizar Clones do Chefão
    clonesBoss.forEach(cl => {
        cl.x += cl.vx;
        if (cl.x <= 15 || cl.x + cl.w >= cvs.width - 15) cl.vx *= -1;
        desenharModeloBoss(cl, true);
        if (Math.random() < 0.015) {
            tirosInimigos.push({ x: cl.x + cl.w / 2, y: cl.y + cl.h, vx: 0, vy: 4.5, tipo: 'fogo' });
        }
    });
    // Renderizar Projéteis dos Inimigos/Chefões
    for (let i = tirosInimigos.length - 1; i >= 0; i--) {
        const ti = tirosInimigos[i];
        ti.x += ti.vx;
        ti.y += ti.vy;
        if (ti.tipo === 'fogo') {
            ctx.fillStyle = '#ff3d00';
            ctx.beginPath();
            ctx.arc(ti.x, ti.y, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffea00';
            ctx.beginPath();
            ctx.arc(ti.x, ti.y + 2, 4, 0, Math.PI * 2);
            ctx.fill();
        } else if (ti.tipo === 'gelo') {
            ctx.fillStyle = '#00e5ff';
            ctx.beginPath();
            ctx.arc(ti.x, ti.y, 6, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = ti.tipo === 'plasma' ? '#ff9100' : '#ff1744';
            ctx.beginPath();
            ctx.arc(ti.x, ti.y, ti.tipo === 'plasma' ? 6 : 3.5, 0, Math.PI * 2);
            ctx.fill();
        }
        if (ti.x > nave.x && ti.x < nave.x + nave.w && ti.y > nave.y && ti.y < nave.y + nave.h) {
            tirosInimigos.splice(i, 1);
            atingirJogador();
            continue;
        }
        if (ti.y > cvs.height + 15 || ti.x < -15 || ti.x > cvs.width + 15) {
            tirosInimigos.splice(i, 1);
        }
    }
    // Partículas
    for (let i = particulas.length - 1; i >= 0; i--) {
        const pt = particulas[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vida--;
        ctx.fillStyle = pt.cor;
        ctx.fillRect(pt.x, pt.y, 4, 4);
        if (pt.vida <= 0) particulas.splice(i, 1);
    }
    ctx.restore();
    requestAnimationFrame(atualizar);
}
function atualizarHUD() {
    document.getElementById('pontos').innerText = pontos;
    if (pontos > recorde) {
        recorde = pontos;
        localStorage.setItem('rec_espaco', recorde);
        document.getElementById('recorde').innerText = recorde;
    }
}
iniciarPlaneta(false);
atualizar();