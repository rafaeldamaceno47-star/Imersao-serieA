document.addEventListener('DOMContentLoaded', () => {
    // Garante que a página sempre comece no topo ao ser recarregada
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    // Seletores de elementos do DOM
    const cardContainer = document.querySelector('.card-container');
    const buscaInput = document.getElementById('buscaInput');
    const botaoBusca = document.getElementById('botao-busca');
    const detalheContainer = document.getElementById('detalhe-clube-container');
    const initialContent = document.getElementById('initial-content');
    const botaoVerTodos = document.getElementById('botao-ver-todos');
    const botaoVoltar = document.getElementById('botao-voltar');

    // Seletores da tela de boas-vindas (overlay)
    const welcomeOverlay = document.getElementById('welcome-overlay');
    const closeWelcomeBtn = document.getElementById('close-welcome-btn');


    let times = []; // Array para armazenar os dados dos times

    // Função para buscar os dados dos times do data.json
    async function fetchTimes() {
        try {
            const response = await fetch('data.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            times = await response.json();
        } catch (error) {
            console.error("Não foi possível carregar os dados dos times:", error);
            cardContainer.innerHTML = "<p>Erro ao carregar os times. Tente novamente mais tarde.</p>";
        }
    }

    // Função para exibir os cards dos times
    function exibirTimes(listaDeTimes) {
        window.scrollTo(0, 0); // Rola a página para o topo
        cardContainer.innerHTML = ''; // Limpa o container
        listaDeTimes.forEach(time => {
            const card = document.createElement('article');
            card.className = 'card';
            card.innerHTML = `
                <img src="${time.escudo}" alt="Escudo do ${time.nome}">
                <h3>${time.nome}</h3>
                <p>${time.descricao}</p>
                <button class="saiba-mais-btn">Conheça mais</button>
            `;
            const saibaMaisBtn = card.querySelector('.saiba-mais-btn');
            saibaMaisBtn.addEventListener('click', () => mostrarDetalhes(time));
            cardContainer.appendChild(card);
        });

        // Mostra o container de cards e esconde o conteúdo inicial
        cardContainer.style.display = 'grid';
        initialContent.style.display = 'none';
        botaoVoltar.style.display = 'block'; // Mostra o botão de voltar
    }

    // Função para mostrar os detalhes de um clube
    function mostrarDetalhes(time) {
        window.scrollTo(0, 0); // Rola a página para o topo
        document.getElementById('detalhe-escudo').src = time.escudo;
        document.getElementById('detalhe-nome').textContent = time.nome;
        document.getElementById('detalhe-ano').textContent = `Fundado em: ${time.ano}`;
        document.getElementById('detalhe-descricao').textContent = time.descricao;
        document.getElementById('detalhe-resumo').innerHTML = time.resumo_detalhado;
        document.getElementById('detalhe-link').href = time.link;

        // Esconde outras seções e mostra os detalhes
        cardContainer.style.display = 'none';
        initialContent.style.display = 'none';
        detalheContainer.style.display = 'flex';
        botaoVoltar.style.display = 'block';
    }

    // --- Event Listeners ---

    // Botão "X" para fechar o card de boas-vindas
    closeWelcomeBtn.addEventListener('click', () => {
        welcomeOverlay.style.display = 'none'; // Esconde a tela de boas-vindas
        detalheContainer.style.display = 'none'; // Garante que os detalhes estejam escondidos
        cardContainer.style.display = 'none'; // Garante que a lista de times esteja escondida
        initialContent.style.display = 'flex'; // Mostra a página inicial com o texto do Brasileirão
    });

    // Botão "Ver todos os times"
    botaoVerTodos.addEventListener('click', () => {
        exibirTimes(times);
        welcomeOverlay.style.display = 'none'; // Garante que o overlay feche
    });

    // Função auxiliar para normalizar strings (remove acentos e converte para minúsculas)
    function normalizeString(str) {
        return str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }

    // Botão de busca
    botaoBusca.addEventListener('click', () => {
        const termoBusca = buscaInput.value;
        if (termoBusca) {
            const termoNormalizado = normalizeString(termoBusca);
            const resultado = times.filter(time => normalizeString(time.nome).includes(termoNormalizado));
            exibirTimes(resultado);
            welcomeOverlay.style.display = 'none'; // Garante que o overlay feche
        }
    });

    // Busca ao pressionar Enter
    buscaInput.addEventListener('keyup', (event) => {
        if (event.key === 'Enter') {
            botaoBusca.click();
        }
    });

    // Botão de voltar principal (contextual)
    botaoVoltar.addEventListener('click', () => {
        // Se estiver na tela de detalhes, volta para a lista de times.
        if (detalheContainer.style.display === 'flex') {
            detalheContainer.style.display = 'none';
            cardContainer.style.display = 'grid';
            botaoVoltar.style.display = 'block'; // Mantém o botão visível
        } 
        // Se estiver na lista de times, volta para a página inicial.
        else if (cardContainer.style.display === 'grid') {
            cardContainer.style.display = 'none';
            initialContent.style.display = 'flex';
            botaoVoltar.style.display = 'none'; // Esconde o botão na página inicial
            buscaInput.value = ''; // Limpa o campo de busca
        }
    });

    // Inicia a aplicação buscando os dados
    fetchTimes();
});