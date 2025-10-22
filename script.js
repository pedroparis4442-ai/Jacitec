const tempoDisplay = document.getElementById('tempo');
const iniciarPararBtn = document.getElementById('iniciarPararBtn');
const reiniciarBtn = document.getElementById('reiniciar');
const concluidoBtn = document.getElementById('concluido');

// Seleciona o container das opções e os botões de opção
const opcoesContainer = document.getElementById('opcoes-calculo');
const botoesOpcao = document.querySelectorAll('#opcoes-calculo button');

// Seleciona os novos elementos da barra de consumo
const feedbackContainer = document.getElementById('feedback-consumo');
const consumoAtualDisplay = document.getElementById('consumo-atual');
const barraProgresso = document.getElementById('barra-progresso');
const avisoTempoDisplay = document.getElementById('aviso-tempo');

// NOVOS SELETORES
const historicoContainer = document.getElementById('historico-container');
const historicoLista = document.getElementById('historico-lista');

// Variáveis de estado
let segundos = 0;
let minutos = 0;
let horas = 0;
let intervalo;
let cronometroRodando = false;
let avisoTempoExibido = false;

// Variável para guardar informações da atividade escolhida
let atividadeAtiva = null; 
let consumoTotalLitros = 0;
let historicoAtividades = []; // Array para o histórico

// Função para formatar o número (adiciona um zero à esquerda)
function formatarNumero(num) {
    return num < 10 ? '0' + num : num;
}

// Função que ATUALIZA o cronômetro, o consumo e a barra
function atualizarCronometro() {
    segundos++;
    if (segundos === 60) {
        segundos = 0;
        minutos++;
    }
    if (minutos === 60) {
        minutos = 0;
        horas++;
    }
    tempoDisplay.textContent = `${formatarNumero(horas)}:${formatarNumero(minutos)}:${formatarNumero(segundos)}`;

// ... (dentro de function atualizarCronometro())

    if (atividadeAtiva) {
        const totalSegundos = (horas * 3600) + (minutos * 60) + segundos;
        consumoTotalLitros = totalSegundos * (atividadeAtiva.vazao / 60);

        // --- INÍCIO DA NOVA LÓGICA DE AVISO ---

        // Define o limite (15 minutos = 900 segundos)
        const limiteSegundos = 900; 

        // Verifica se o tempo passou do limite E se o aviso ainda não foi mostrado
        if (totalSegundos >= limiteSegundos && !avisoTempoExibido) {
            let comparacao = ""; // Mensagem de comparação
            
            // Escolhe uma comparação baseada na atividade
            if (atividadeAtiva.nome.includes("Banho")) {
                comparacao = "regar um pequeno jardim por 2 dias!";
            } else if (atividadeAtiva.nome.includes("Louça")) {
                comparacao = "dar água para um cachorro por mais de um mês!";
            } else {
                // Mensagem genérica para outras atividades
                comparacao = "abastecer 30 descargas de vaso sanitário (modelo econômico)!";
            }

            // Exibe a mensagem e atualiza a flag
            avisoTempoDisplay.textContent = `Atenção: Você já gastou ${consumoTotalLitros.toFixed(1)}L! Com essa água, você poderia ${comparacao}`;
            avisoTempoDisplay.classList.remove('hidden');
            avisoTempoExibido = true; // Marca que o aviso já foi exibido
        }
        // --- FIM DA NOVA LÓGICA DE AVISO ---


        // --- INÍCIO DA CORREÇÃO ---
// ... (resto da função continua igual)

        // Calcula o consumo relativo ao máximo usando o módulo (%)
        // Ex: Se max=60L e consumoTotal=61L, consumoRelativo = 1L
        const consumoRelativo = consumoTotalLitros % atividadeAtiva.max;
        
        let porcentagem;

        // Se o consumo relativo é 0 (ex: 60L, 120L) E o consumo total não é 0,
        // significa que atingiu o 100% exato.
        if (consumoRelativo === 0 && consumoTotalLitros > 0) {
            porcentagem = 100;
        } else {
            // Caso contrário, calcula a porcentagem do consumo relativo
            porcentagem = (consumoRelativo / atividadeAtiva.max) * 100;
        }

        consumoAtualDisplay.textContent = `Consumo: ${consumoTotalLitros.toFixed(2)} litros`;
        
        // Remove o Math.min, pois a lógica do módulo já faz a barra "reiniciar"
        barraProgresso.style.width = porcentagem + '%';

        // --- FIM DA CORREÇÃO ---
    }
}

// LÓGICA PARA O BOTÃO INICIAR/PARAR
iniciarPararBtn.addEventListener('click', () => {
    // Se for o primeiro clique (nenhuma atividade escolhida)
    if (atividadeAtiva === null) {
        opcoesContainer.classList.remove('hidden');
        iniciarPararBtn.classList.add('hidden');
        return;
    }

    // Alterna o estado do cronômetro
    cronometroRodando = !cronometroRodando;

    if (cronometroRodando) {
        // Se estava parado, continua
        intervalo = setInterval(atualizarCronometro, 1000);
        iniciarPararBtn.textContent = 'Parar';
    } else {
        // Se estava rodando, para
        clearInterval(intervalo);
        iniciarPararBtn.textContent = 'Continuar'; 
    }
});

// Função que reseta tudo
function resetarEstado() {
    clearInterval(intervalo);
    cronometroRodando = false;
    segundos = 0;
    minutos = 0;
    horas = 0;
    tempoDisplay.textContent = '00:00:00';
    atividadeAtiva = null;
    consumoTotalLitros = 0;

    avisoTempoDisplay.classList.add('hidden'); // Esconde a mensagem
    avisoTempoExibido = false; // Reseta a flag do aviso
    opcoesContainer.classList.add('hidden');
    feedbackContainer.classList.add('hidden');

    consumoAtualDisplay.textContent = 'Consumo: 0.00 litros';
    barraProgresso.style.width = '0%';

    iniciarPararBtn.textContent = 'Iniciar';
    iniciarPararBtn.classList.remove('hidden');
    reiniciarBtn.classList.add('hidden');
    concluidoBtn.classList.add('hidden');
}

// Botão REINICIAR: Reseta tudo para o estado inicial
reiniciarBtn.addEventListener('click', resetarEstado);


// Lógica para os BOTÕES DE OPÇÃO DE ATIVIDADE
botoesOpcao.forEach(botao => {
    botao.addEventListener('click', () => {
        const vazao = parseFloat(botao.dataset.vazao);
        const max = parseFloat(botao.dataset.max); // Pega o consumo máximo
        const nome = botao.dataset.nome || botao.textContent.trim(); // guarda nome se houver, senão usa texto do botão
        atividadeAtiva = { vazao: vazao, max: max, nome: nome };

        opcoesContainer.classList.add('hidden');
        feedbackContainer.classList.remove('hidden');
        
        // Configura e mostra os botões de ação
        iniciarPararBtn.textContent = 'Parar';
        iniciarPararBtn.classList.remove('hidden');
        reiniciarBtn.classList.remove('hidden');
        concluidoBtn.classList.remove('hidden');

        // Inicia o cronômetro
        cronometroRodando = true;
        intervalo = setInterval(atualizarCronometro, 1000);
    });
});

// FUNÇÃO NOVA: Atualiza a lista de histórico no HTML
function atualizarHistorico() {
    // 1. Se o histórico estiver vazio, esconde o container
    if (historicoAtividades.length === 0) {
        historicoContainer.classList.add('hidden');
        return;
    }

    // 2. Se tiver itens, mostra o container e limpa a lista antiga
    historicoContainer.classList.remove('hidden');
    historicoLista.innerHTML = ''; 

    // 3. Cria e adiciona os itens <li> na lista
    historicoAtividades.forEach(item => {
        const li = document.createElement('li');
        
        // Formata o conteúdo do item
        li.innerHTML = `
            <strong>${item.nome}</strong>
            <p>Tempo: ${item.tempo}</p>
            <p>Consumo: ${item.consumo.toFixed(2)} L</p>
        `;
        
        historicoLista.appendChild(li);
    });
}

// LÓGICA COMPLETA PARA O BOTÃO CONCLUÍDO (Corrigida)
concluidoBtn.addEventListener('click', () => {
    clearInterval(intervalo);
    cronometroRodando = false;

    const tempoFinal = tempoDisplay.textContent || '00:00:00';
    const consumoFinal = (typeof consumoTotalLitros === 'number' && consumoTotalLitros > 0)
        ? consumoTotalLitros
        : (atividadeAtiva ? ((tempoFinal.split(':').reduce((a,t,i)=> a + parseInt(t,10)*(i===0?3600:i===1?60:1),0)) * (atividadeAtiva.vazao/60)) : 0);
    const atividadeFinal = atividadeAtiva ? { ...atividadeAtiva } : null;

    // debug
    console.log('DEBUG relatório ->', { atividadeFinal, tempoFinal, consumoFinal });

    // 1. Cria o objeto para o histórico
    const entradaHistorico = {
        nome: atividadeFinal ? (atividadeFinal.nome || 'Atividade') : 'Desconhecida',
        tempo: tempoFinal,
        consumo: consumoFinal
    };
    // 2. Adiciona no início do array (para aparecer no topo)
    historicoAtividades.unshift(entradaHistorico);
    // 3. Chama a função para atualizar o HTML
    atualizarHistorico();

    // <-- MUDANÇA AQUI 1: Esconde os botões -->
    // Esconde os botões de ação ENQUANTO o modal estiver aberto
    iniciarPararBtn.classList.add('hidden');
    concluidoBtn.classList.add('hidden');
    reiniciarBtn.classList.add('hidden');

    // <-- MUDANÇA AQUI 2: Passa a função resetarEstado como callback -->
    // Chama o relatório e passa a função 'resetarEstado' para ser executada QUANDO o modal fechar
    mostrarRelatorio(consumoFinal, tempoFinal, atividadeFinal, resetarEstado);

    // REMOVE a chamada direta. O reset agora é feito ao fechar o modal.
    // resetarEstado(); 
});

// Função que cria e mostra um modal de relatório
// <-- MUDANÇA AQUI 3: Adiciona o parâmetro 'onCloseCallback' -->
function mostrarRelatorio(consumo, tempoStr, atividade, onCloseCallback) {
    // remove modal anterior se existir
    const existing = document.getElementById('relatorio-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'relatorio-modal';
    overlay.style.cssText = `
        position:fixed; inset:0; display:flex; align-items:center; justify-content:center;
        background:rgba(0,0,0,0.4); z-index:9999; padding:20px;
    `;

    const card = document.createElement('div');
    card.style.cssText = `
        background:#fff; border-radius:8px; max-width:420px; width:100%; padding:18px;
        box-shadow:0 6px 24px rgba(0,0,0,0.2); font-family:system-ui,Segoe UI,Roboto,Arial;
    `;

    const titulo = document.createElement('h3');
    titulo.textContent = 'Relatório de Consumo';
    titulo.style.margin = '0 0 8px 0';

    const atividadeInfo = document.createElement('p');
    atividadeInfo.style.margin = '6px 0';
    atividadeInfo.textContent = `Atividade: ${atividade ? (atividade.nome || ('vazão: ' + atividade.vazao)) : '—'}`;

    const tempoInfo = document.createElement('p');
    tempoInfo.style.margin = '6px 0';
    tempoInfo.textContent = `Tempo: ${tempoStr}`;

    const consumoInfo = document.createElement('p');
    consumoInfo.style.margin = '6px 0 14px 0';
    consumoInfo.textContent = `Consumo: ${consumo.toFixed(2)} litros`;

    const botoes = document.createElement('div');
    botoes.style.cssText = 'display:flex; gap:8px; justify-content:flex-end;';

    const fecharBtn = document.createElement('button');
    fecharBtn.textContent = 'Fechar';
    fecharBtn.style.cssText = 'padding:6px 10px;';

    const salvarBtn = document.createElement('button');
    salvarBtn.textContent = 'Salvar relatório';
    salvarBtn.style.cssText = 'padding:6px 10px;';

    // fechar
    fecharBtn.addEventListener('click', () => {
        overlay.remove();
        // <-- MUDANÇA AQUI 4: Chama o callback (a função resetarEstado) ao fechar -->
        if (onCloseCallback) {
            onCloseCallback();
        }
    });

    // salvar como .txt simples
    salvarBtn.addEventListener('click', () => {
        const texto = `Relatório de Consumo\nAtividade: ${atividade ? (atividade.nome || atividade.vazao) : '—'}\nTempo: ${tempoStr}\nConsumo: ${consumo.toFixed(2)} litros\n`;
        const blob = new Blob([texto], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'relatorio_consumo.txt';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    });

    botoes.appendChild(fecharBtn);
    botoes.appendChild(salvarBtn);

    card.appendChild(titulo);
    card.appendChild(atividadeInfo);
    card.appendChild(tempoInfo);
    card.appendChild(consumoInfo);
    card.appendChild(botoes);

    overlay.appendChild(card);
    document.body.appendChild(overlay);
}

// Abrir/fechar histórico em telas menores
(function() {
  const btn = document.getElementById('toggle-historico-btn');
  const historico = document.getElementById('historico-container');
  const slide = document.getElementById('cronometro-section');
  if (!btn || !historico || !slide) return;

  function toggleHistorico() {
    const aberto = historico.classList.toggle('aberto');
    btn.setAttribute('aria-expanded', aberto);
    btn.textContent = aberto ? 'Fechar Histórico' : 'Mostrar Histórico';
    if (aberto) {
      slide.classList.add('historico-aberto');
    } else {
      slide.classList.remove('historico-aberto');
    }
  }

  btn.addEventListener('click', toggleHistorico);

  document.addEventListener('click', function(e) {
    if (
      window.innerWidth < 900 &&
      historico.classList.contains('aberto') &&
      !historico.contains(e.target) &&
      e.target !== btn
    ) {
      historico.classList.remove('aberto');
      btn.setAttribute('aria-expanded', false);
      btn.textContent = 'Mostrar Histórico';
      slide.classList.remove('historico-aberto');
    }
  });
})();