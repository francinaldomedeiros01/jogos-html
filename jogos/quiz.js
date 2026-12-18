const bancoPerguntas = {
    geral: [
      { p: "Qual é o maior planeta do Sistema Solar?", o: ["Júpiter", "Saturno", "Netuno", "Terra"], c: 0 },
      { p: "Em que continente fica o deserto do Saara?", o: ["Ásia", "África", "América do Sul", "Oceania"], c: 1 },
      { p: "Quem pintou a obra 'Mona Lisa'?", o: ["Michelangelo", "Van Gogh", "Leonardo da Vinci", "Picasso"], c: 2 },
      { p: "Qual elemento químico tem o símbolo 'O'?", o: ["Ouro", "Ósmio", "Oxigênio", "Prata"], c: 2 },
      { p: "Quantos ossos tem o corpo humano adulto aproximadamente?", o: ["206", "180", "250", "300"], c: 0 },
      { p: "Qual é o oceano mais profundo do mundo?", o: ["Atlântico", "Índico", "Ártico", "Pacífico"], c: 3 },
      { p: "Qual país tem o formato de uma bota?", o: ["Espanha", "Grécia", "Itália", "Portugal"], c: 2 },
      { p: "Qual é o metal mais leve da tabela periódica?", o: ["Lítio", "Alumínio", "Ferro", "Titânio"], c: 0 },
      { p: "Em que ano o homem pisou na Lua pela primeira vez?", o: ["1965", "1969", "1972", "1959"], c: 1 },
      { p: "Qual é o maior animal terrestre atual?", o: ["Girafa", "Rinoceronte", "Elefante-africano", "Hipopótamo"], c: 2 }
    ],
    atualidades: [
      { p: "Qual país sediou os Jogos Olímpicos de Verão de 2024?", o: ["Japão", "Estados Unidos", "França", "Brasil"], c: 2 },
      { p: "Onde foi realizada a Copa do Mundo FIFA de 2026?", o: ["Catar", "EUA, Canadá e México", "Espanha e Portugal", "Arábia Saudita"], c: 1 },
      { p: "Qual tecnologia lidera os investimentos das Big Techs atualmente?", o: ["TV 3D", "Inteligência Artificial", "Blu-ray", "Rádio AM"], c: 1 },
      { p: "Qual cidade brasileira sediou a conferência climática COP30?", o: ["Rio de Janeiro", "São Paulo", "Belém", "Manaus"], c: 2 },
      { p: "Qual empresa é criadora do modelo ChatGPT?", o: ["OpenAI", "Meta", "Apple", "Netflix"], c: 0 },
      { p: "Qual bloco econômico ampliou seus membros incluindo Egito e Emirados Árabes?", o: ["Mercosul", "BRICS", "OTAN", "União Europeia"], c: 1 },
      { p: "Qual programa espacial da NASA visa levar humanos de volta à Lua?", o: ["Apollo", "Artemis", "Voyager", "Curiosity"], c: 1 },
      { p: "Quais fontes renováveis mais cresceram na matriz elétrica brasileira?", o: ["Nuclear e Carvão", "Solar e Eólica", "Gás e Diesel", "Geotérmica"], c: 1 },
      { p: "Qual rede social de vídeos curtos pertence à ByteDance?", o: ["Instagram", "TikTok", "Snapchat", "Pinterest"], c: 1 },
      { p: "Qual moeda digital descentralizada é a mais valiosa do mundo?", o: ["Ethereum", "Bitcoin", "Dogecoin", "Litecoin"], c: 1 }
    ],
    exatas: [
      { p: "Qual é o valor aproximado de Pi (π)?", o: ["3,14", "2,71", "1,61", "4,13"], c: 0 },
      { p: "Quanto é 2 elevado à 5ª potência (2⁵)?", o: ["16", "32", "64", "10"], c: 1 },
      { p: "Qual é a raiz quadrada de 144?", o: ["11", "14", "12", "16"], c: 2 },
      { p: "Quantos graus tem a soma dos ângulos internos de um triângulo?", o: ["90°", "360°", "180°", "270°"], c: 2 },
      { p: "Na física, qual grandeza é medida em Newtons (N)?", o: ["Energia", "Força", "Potência", "Pressão"], c: 1 },
      { p: "Se 3x + 5 = 20, qual é o valor de x?", o: ["3", "5", "15", "4"], c: 1 },
      { p: "Qual é o único número primo par?", o: ["0", "1", "2", "4"], c: 2 },
      { p: "Qual fórmula calcula a área de um círculo?", o: ["2 · π · r", "π · r²", "b · h", "L²"], c: 1 },
      { p: "Quanto é 15% de 200?", o: ["15", "20", "30", "45"], c: 2 },
      { p: "Qual é a velocidade da luz no vácuo aproximadamente?", o: ["300.000 km/s", "150.000 km/s", "340 m/s", "1.000 km/h"], c: 0 }
    ]
  };
  
  let dificuldade = 'normal', tempoMax = 15, categoria = 'geral';
  let questaoAtual = 0, pontos = 0, combo = 1, timer, tempoRestante, perguntasPartida = [];
  let recorde = parseInt(localStorage.getItem('rec_quiz') || 0);
  document.getElementById('rec-display').innerText = recorde;
  
  function setDificuldade(dif, seg, btn) {
    dificuldade = dif; tempoMax = seg;
    document.querySelectorAll('.seletor-dificuldade button').forEach(b => b.classList.remove('ativo'));
    btn.classList.add('ativo');
  }
  
  function setCategoria(cat, btn) {
    categoria = cat;
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('ativa'));
    btn.classList.add('ativa');
  }
  
  function gerarPerguntasSoma() {
    return Array.from({ length: 10 }, () => {
      const max = dificuldade === 'facil' ? 25 : (dificuldade === 'normal' ? 99 : 450);
      const a = Math.floor(Math.random() * max) + 5;
      const b = Math.floor(Math.random() * max) + 5;
      const c = dificuldade === 'dificil' ? Math.floor(Math.random() * 100) + 10 : 0;
      const correta = a + b + c;
      const texto = c > 0 ? `Quanto é ${a} + ${b} + ${c}?` : `Quanto é ${a} + ${b}?`;
  
      const opcoes = new Set([correta]);
      while (opcoes.size < 4) {
        const erro = correta + (Math.floor(Math.random() * 21) - 10);
        if (erro !== correta && erro > 0) opcoes.add(erro);
      }
      const arrOpcoes = Array.from(opcoes).sort(() => Math.random() - 0.5);
      return { p: texto, o: arrOpcoes, c: arrOpcoes.indexOf(correta) };
    });
  }
  
  function comecarJogo() {
    questaoAtual = 0; pontos = 0; combo = 1;
    document.getElementById('pontos-txt').innerText = 0;
    document.getElementById('combo-txt').innerText = 'Combo: 1x';
    perguntasPartida = categoria === 'soma' ? gerarPerguntasSoma() : [...bancoPerguntas[categoria]].sort(() => Math.random() - 0.5);
  
    document.getElementById('tela-inicio').classList.add('oculto');
    document.getElementById('tela-fim').classList.add('oculto');
    document.getElementById('tela-jogo').classList.remove('oculto');
    carregarQuestao();
  }
  
  function carregarQuestao() {
    if (questaoAtual >= 10) return finalizarJogo();
    clearInterval(timer);
  
    const q = perguntasPartida[questaoAtual];
    document.getElementById('num-q').innerText = questaoAtual + 1;
    document.getElementById('pergunta-txt').innerText = q.p;
  
    const box = document.getElementById('opcoes-box');
    box.innerHTML = '';
    q.o.forEach((texto, idx) => {
      const btn = document.createElement('button');
      btn.className = 'opcao-btn';
      btn.innerText = texto;
      btn.onclick = () => responder(idx, btn);
      box.appendChild(btn);
    });
  
    tempoRestante = tempoMax;
    atualizarBarra();
    timer = setInterval(() => {
      tempoRestante -= 0.1;
      atualizarBarra();
      if (tempoRestante <= 0) { clearInterval(timer); responder(-1, null); }
    }, 100);
  }
  
  function atualizarBarra() {
    const barra = document.getElementById('barra-tempo');
    const pct = Math.max(0, (tempoRestante / tempoMax) * 100);
    barra.style.width = pct + '%';
    barra.style.backgroundColor = pct > 50 ? '#00e676' : (pct > 25 ? '#ffd600' : '#ff5252');
  }
  
  function responder(idx, btnClicado) {
    clearInterval(timer);
    const q = perguntasPartida[questaoAtual];
    const botoes = document.querySelectorAll('.opcao-btn');
    botoes.forEach(b => b.disabled = true);
  
    if (idx === q.c) {
      btnClicado.classList.add('correta');
      pontos += (10 + Math.ceil(tempoRestante * 2)) * combo;
      combo = Math.min(combo + 1, 5);
    } else {
      if (btnClicado) btnClicado.classList.add('errada');
      botoes[q.c].classList.add('correta');
      combo = 1;
    }
  
    document.getElementById('pontos-txt').innerText = pontos;
    document.getElementById('combo-txt').innerText = `Combo: ${combo}x`;
    setTimeout(() => { questaoAtual++; carregarQuestao(); }, 1000);
  }
  
  function finalizarJogo() {
    document.getElementById('tela-jogo').classList.add('oculto');
    document.getElementById('tela-fim').classList.remove('oculto');
    document.getElementById('final-pontos').innerText = pontos;
  
    if (pontos > recorde) {
      recorde = pontos;
      localStorage.setItem('rec_quiz', recorde);
      document.getElementById('msg-recorde').innerText = '🏆 NOVO RECORDE ALCANÇADO!';
    } else {
      document.getElementById('msg-recorde').innerText = `Seu recorde: ${recorde} pts`;
    }
  }
  
  function voltarMenu() {
    document.getElementById('rec-display').innerText = recorde;
    document.getElementById('tela-fim').classList.add('oculto');
    document.getElementById('tela-inicio').classList.remove('oculto');
  }
  