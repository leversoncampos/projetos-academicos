// historico.js - Gerenciamento do Histórico de Movimentações

let movimentacoes = [];
let movimentacoesFiltradas = [];
let categorias = [];
let fornecedores = [];
let produtos = [];

// ===================================================================
// UTILS DE AUTENTICAÇÃO
// ===================================================================

/**
 * Função utilitária para buscar recursos da API.
 * Usa o fetch padrão, pois todas as rotas estão liberadas (permitAll()).
 * Adiciona tratamento de erro de redirecionamento (caso a segurança seja ligada novamente).
 */
async function fetchApi(url, options = {}) {
    const response = await fetch(url, options);

    // Se a rota for protegida novamente e retornar 401 ou 403 (Não autorizado/Proibido),
    // é uma boa prática redirecionar para o login.
    if (response.status === 401 || response.status === 403) {
        console.error('Sessão expirada ou não autorizada. Redirecionando para login.');
        // Redireciona para a página de login para reautenticar
        window.location.href = '/login.html';
        throw new Error('Não Autorizado');
    }

    if (!response.ok) {
        throw new Error(`Erro na API: Status ${response.status}`);
    }

    return response;
}


// ===================================================================
// CARREGAR DADOS DO USUÁRIO
// ===================================================================

function carregarDadosUsuario() {
    // Usando localStorage - idealmente, este dado viria do token JWT
    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado') || '{}');
    if (usuarioLogado.nome) {
        document.getElementById('user-name').textContent = usuarioLogado.nome.split(' ')[0];
        document.getElementById('user-email').textContent = usuarioLogado.login || usuarioLogado.email;
        document.getElementById('user-initial').textContent = usuarioLogado.nome.charAt(0).toUpperCase();
    }
}

// ===================================================================
// CARREGAR HISTÓRICO DO BACKEND
// ===================================================================

async function carregarHistorico() {
    try {
        console.log('📥 Carregando histórico de movimentações...');
        // Usa a função fetchApi para buscar os dados
        const response = await fetchApi('/api/historico');

        movimentacoes = await response.json();
        movimentacoesFiltradas = [...movimentacoes];
        console.log(`✅ ${movimentacoes.length} movimentações carregadas`);
        renderizarTabela();
        atualizarResumo();

    } catch (error) {
        if (error.message !== 'Não Autorizado') { // Evita mostrar mensagem se for erro de auth
            console.error('❌ Erro ao carregar histórico:', error);
            mostrarMensagem('Erro ao carregar histórico de movimentações.', 'error');
        }
    }
}

// ===================================================================
// CARREGAR DADOS AUXILIARES PARA FILTROS
// ===================================================================

async function carregarDadosAuxiliares() {
    try {
        // Carregar categorias
        const respCat = await fetchApi('/api/categorias');
        categorias = await respCat.json();
        popularSelectCategorias();

        // Carregar fornecedores
        const respForn = await fetchApi('/api/fornecedores');
        fornecedores = await respForn.json();
        popularSelectFornecedores();

        // Carregar produtos
        const respProd = await fetchApi('/api/produtos');
        produtos = await respProd.json();
        popularSelectProdutos();

    } catch (error) {
        console.error('Erro ao carregar dados auxiliares:', error);
    }
}

function popularSelectCategorias() {
    const select = document.getElementById('filter-categoria');
    select.innerHTML = '<option value="">Todas as Categorias</option>';
    categorias.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.id;
        option.textContent = cat.nome;
        select.appendChild(option);
    });
}

function popularSelectFornecedores() {
    const select = document.getElementById('filter-fornecedor');
    select.innerHTML = '<option value="">Todos os Fornecedores</option>';
    fornecedores.forEach(forn => {
        const option = document.createElement('option');
        option.value = forn.id;
        option.textContent = forn.razaoSocial;
        select.appendChild(option);
    });
}

function popularSelectProdutos() {
    const select = document.getElementById('filter-produto');
    select.innerHTML = '<option value="">Todos os Produtos</option>';
    produtos.forEach(prod => {
        const option = document.createElement('option');
        option.value = prod.id;
        option.textContent = `${prod.nome} (${prod.sku})`;
        select.appendChild(option);
    });
}

// ===================================================================
// APLICAR FILTROS
// ===================================================================

function aplicarFiltros() {
    const tipo = document.getElementById('filter-tipo').value;
    // Conversão para Number é importante, pois valores de select são strings
    const categoriaId = document.getElementById('filter-categoria').value;
    const fornecedorId = document.getElementById('filter-fornecedor').value;
    const produtoId = document.getElementById('filter-produto').value;

    movimentacoesFiltradas = movimentacoes.filter(mov => {
        const matchTipo = !tipo || mov.tipo === tipo;
        // Compara com == para que a string vazia "" seja tratada como falso/nulo
        const matchCategoria = !categoriaId || mov.categoriaId == categoriaId;
        const matchFornecedor = !fornecedorId || mov.fornecedorId == fornecedorId;
        const matchProduto = !produtoId || mov.produtoId == produtoId;

        return matchTipo && matchCategoria && matchFornecedor && matchProduto;
    });

    renderizarTabela();
    atualizarResumo();
}

// ===================================================================
// FILTRAR POR PERÍODO
// ===================================================================

async function filtrarPorPeriodo() {
    const dataInicio = document.getElementById('filter-data-inicio').value;
    const dataFim = document.getElementById('filter-data-fim').value;

    if (!dataInicio || !dataFim) {
        mostrarMensagem('Selecione ambas as datas (início e fim).', 'error');
        return;
    }

    try {
        // Usa a função fetchApi para buscar os dados com as datas
        const response = await fetchApi(`/api/historico/periodo?dataInicio=${dataInicio}&dataFim=${dataFim}`);

        movimentacoes = await response.json();
        movimentacoesFiltradas = [...movimentacoes];
        renderizarTabela();
        atualizarResumo();
        mostrarMensagem(`📅 Exibindo período de ${formatarData(dataInicio)} a ${formatarData(dataFim)}`, 'success');

    } catch (error) {
        if (error.message !== 'Não Autorizado') {
            console.error('Erro ao filtrar período:', error);
            mostrarMensagem('Erro ao filtrar por período.', 'error');
        }
    }
}

// ===================================================================
// LIMPAR TODOS OS FILTROS
// ===================================================================

function limparFiltros() {
    document.getElementById('filter-tipo').value = '';
    document.getElementById('filter-categoria').value = '';
    document.getElementById('filter-fornecedor').value = '';
    document.getElementById('filter-produto').value = '';
    document.getElementById('filter-data-inicio').value = '';
    document.getElementById('filter-data-fim').value = '';

    carregarHistorico();
}

// ===================================================================
// ATUALIZAR RESUMO ESTATÍSTICO
// ===================================================================

function atualizarResumo() {
    const total = movimentacoesFiltradas.length;
    const entradas = movimentacoesFiltradas.filter(m => m.tipo === 'ENTRADA').length;
    const saidas = movimentacoesFiltradas.filter(m => m.tipo === 'SAIDA').length;
    const ajustes = movimentacoesFiltradas.filter(m => m.tipo === 'AJUSTE_INVENTARIO').length;

    document.getElementById('total-registros').textContent = total;
    document.getElementById('total-entradas').textContent = entradas;
    document.getElementById('total-saidas').textContent = saidas;
    document.getElementById('total-ajustes').textContent = ajustes;
}

function formatarData(data) {
    // Formata a data de 'YYYY-MM-DD' para 'DD/MM/YYYY'
    const partes = data.split('-');
    if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }
    return data;
}

function mostrarMensagem(msg, tipo = 'success') {
    const div = document.getElementById('mensagem-feedback');
    if (!div) return;

    div.className = 'fixed top-5 right-5 z-50 shadow-xl rounded-xl px-5 py-3 font-bold ' +
        (tipo === 'success' ? 'bg-green-500' : 'bg-red-500') +
        ' text-white transition-opacity duration-300 opacity-100';
    div.innerText = msg;
    div.style.display = 'block';

    setTimeout(() => {
        div.style.display = 'none';
    }, 4000);
}

/**
 * Renderiza a tabela HTML com os dados filtrados.
 */
function renderizarTabela() {
    const tbody = document.getElementById('tabela-historico');
    tbody.innerHTML = '';

    if (movimentacoesFiltradas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="px-8 py-12 text-center text-slate-400">Nenhuma movimentação encontrada.</td></tr>';
        return;
    }

    movimentacoesFiltradas.forEach(mov => {
        const tr = document.createElement('tr');
        tr.classList.add('table-row', 'hover:bg-slate-50', 'transition-colors');

        // Lógica de cores e ícones por tipo de movimentação
        let badgeClass = 'badge ';
        let icone = '';

        if (mov.tipo === 'ENTRADA') {
            badgeClass += 'badge-entrada';
            icone = '<svg class="w-3.5 h-3.5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m0-16l-4 4m4-4l4 4"/></svg>';
        } else if (mov.tipo === 'SAIDA') {
            badgeClass += 'badge-saida';
            icone = '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 20v-16m0 16l-4-4m4 4l4-4"/></svg>';
        } else {
            badgeClass += 'badge-ajuste';
            icone = '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/></svg>';
        }

        tr.innerHTML = `
            <td class="px-6 py-4 text-slate-700 font-medium whitespace-nowrap">
                ${mov.dataHoraFormatada}
            </td>
            <td class="px-6 py-4">
                <span class="${badgeClass}">
                    ${icone}
                    ${mov.tipoFormatado}
                </span>
            </td>
            <td class="px-6 py-4">
                <div class="font-semibold text-slate-800">${mov.produtoNome}</div>
                <div class="text-xs text-slate-400">${mov.produtoSku}</div>
            </td>
            <td class="px-6 py-4">
                <span class="px-2 py-1 rounded bg-blue-50 text-blue-700 text-xs font-medium">${mov.categoriaNome}</span>
            </td>
            <td class="px-6 py-4 text-slate-600 text-sm">
                ${mov.fornecedorRazaoSocial || '<span class="text-slate-400 italic">N/A</span>'}
            </td>
            <td class="px-6 py-4 text-slate-800 font-bold text-center">
                ${mov.quantidade}
            </td>
            <td class="px-6 py-4 text-slate-600 text-sm">
                ${mov.usuarioNome || '<span class="text-slate-400 italic">Sistema</span>'}
            </td>
            <td class="px-6 py-4 text-slate-500 text-sm max-w-xs truncate" title="${mov.justificativa}">
                ${mov.justificativa || '—'}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ===================================================================
// INICIALIZAÇÃO
// ===================================================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Inicializando página de histórico...');

    carregarDadosUsuario();
    carregarHistorico();
    carregarDadosAuxiliares();

    // Event listeners para filtros de seleção rápida
    document.getElementById('filter-tipo')?.addEventListener('change', aplicarFiltros);
    document.getElementById('filter-categoria')?.addEventListener('change', aplicarFiltros);
    document.getElementById('filter-fornecedor')?.addEventListener('change', aplicarFiltros);
    document.getElementById('filter-produto')?.addEventListener('change', aplicarFiltros);

    // Event listeners para botões
    document.getElementById('btn-aplicar-periodo')?.addEventListener('click', filtrarPorPeriodo);
    document.getElementById('btn-limpar-filtros')?.addEventListener('click', limparFiltros);
});