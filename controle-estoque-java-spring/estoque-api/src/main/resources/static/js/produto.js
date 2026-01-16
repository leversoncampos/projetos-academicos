// produto.js - Gerenciamento de Produtos COM EDIÇÃO/EXCLUSÃO

let produtos = [];
let produtosFiltrados = [];
let produtoEmEdicao = null;

// Carregar dados do usuário
function carregarDadosUsuario() {
    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado') || '{}');
    if (usuarioLogado.nome) {
        document.getElementById('user-name').textContent = usuarioLogado.nome.split(' ')[0];
        document.getElementById('user-email').textContent = usuarioLogado.login || usuarioLogado.email;
        document.getElementById('user-initial').textContent = usuarioLogado.nome.charAt(0).toUpperCase();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    carregarDadosUsuario();
    carregarProdutosDoBackend();

    const formProduto = document.getElementById('form-produto');

    // Busca em tempo real
    document.getElementById('search-input')?.addEventListener('input', aplicarFiltros);

    // Filtros
    document.getElementById('filter-categoria')?.addEventListener('change', aplicarFiltros);
    document.getElementById('filter-fornecedor')?.addEventListener('change', aplicarFiltros);
    document.getElementById('filter-estoque')?.addEventListener('change', aplicarFiltros);

    // Limpar filtros
    document.getElementById('btn-limpar-filtros')?.addEventListener('click', limparFiltros);

    if (formProduto) {
        formProduto.addEventListener('submit', async (e) => {
            e.preventDefault();

            const nome = document.getElementById('prod-nome').value.trim();
            const sku = document.getElementById('prod-sku').value.trim();
            const descricao = document.getElementById('prod-descricao')?.value.trim() || "Sem descrição";
            const precoCusto = document.getElementById('prod-preco-custo').value;
            const precoVenda = document.getElementById('prod-preco-venda').value;
            const quantidadeAtual = document.getElementById('prod-estoque').value;
            const estoqueMinimo = document.getElementById('prod-estoque-minimo').value;
            const categoriaId = document.getElementById('prod-categoria').value;
            const fornecedorId = document.getElementById('prod-fornecedor')?.value;

            if (!nome || !sku || !categoriaId || !precoCusto || !precoVenda) {
                mostrarMensagem("Preencha todos os campos obrigatórios.", 'error');
                return;
            }

            const produtoPayload = {
                nome: nome,
                sku: sku,
                descricao: descricao,
                precoCusto: parseFloat(precoCusto),
                precoVenda: parseFloat(precoVenda),
                quantidadeAtual: parseInt(quantidadeAtual),
                estoqueMinimo: parseInt(estoqueMinimo),
                categoria: { id: parseInt(categoriaId) }
            };

            if (fornecedorId && fornecedorId !== "") {
                produtoPayload.fornecedorPadrao = { id: parseInt(fornecedorId) };
            }

            try {
                let response;

                if (produtoEmEdicao) {
                    response = await fetch(`/api/produtos/${produtoEmEdicao.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(produtoPayload)
                    });

                    if (response.ok) {
                        mostrarMensagem("✅ Produto atualizado com sucesso!", 'success');
                    }
                } else {
                    response = await fetch('/api/produtos', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(produtoPayload)
                    });

                    if (response.ok) {
                        mostrarMensagem("✅ Produto salvo com sucesso!", 'success');
                    }
                }

                if (response.ok) {
                    await carregarProdutosDoBackend();
                    formProduto.reset();
                    produtoEmEdicao = null;
                    toggleModal('modal-produto');
                } else {
                    const erro = await response.text();
                    mostrarMensagem("Erro: " + erro, 'error');
                }
            } catch (error) {
                console.error("Erro ao salvar:", error);
                mostrarMensagem("Erro de conexão com o servidor.", 'error');
            }
        });
    }
});

async function carregarProdutosDoBackend() {
    try {
        const response = await fetch('/api/produtos');
        if (response.ok) {
            produtos = await response.json();
            produtosFiltrados = [...produtos];
            renderizarTabela();
            atualizarFiltros();
        }
    } catch (error) {
        console.error("Erro ao carregar produtos:", error);
        mostrarMensagem("Erro ao carregar produtos.", 'error');
    }
}

function aplicarFiltros() {
    const busca = document.getElementById('search-input')?.value.toLowerCase() || '';
    const categoriaId = document.getElementById('filter-categoria')?.value || '';
    const fornecedorId = document.getElementById('filter-fornecedor')?.value || '';
    const estoqueFilter = document.getElementById('filter-estoque')?.value || '';

    produtosFiltrados = produtos.filter(produto => {
        const matchBusca = !busca ||
            produto.nome.toLowerCase().includes(busca) ||
            produto.sku.toLowerCase().includes(busca);

        const matchCategoria = !categoriaId || produto.categoria?.id == categoriaId;
        const matchFornecedor = !fornecedorId || produto.fornecedorPadrao?.id == fornecedorId;

        let matchEstoque = true;
        if (estoqueFilter === 'baixo') {
            matchEstoque = produto.quantidadeAtual <= produto.estoqueMinimo;
        } else if (estoqueFilter === 'medio') {
            matchEstoque = produto.quantidadeAtual > produto.estoqueMinimo &&
                          produto.quantidadeAtual <= produto.estoqueMinimo * 3;
        } else if (estoqueFilter === 'alto') {
            matchEstoque = produto.quantidadeAtual > produto.estoqueMinimo * 3;
        }

        return matchBusca && matchCategoria && matchFornecedor && matchEstoque;
    });

    renderizarTabela();
}

function limparFiltros() {
    document.getElementById('search-input').value = '';
    document.getElementById('filter-categoria').value = '';
    document.getElementById('filter-fornecedor').value = '';
    document.getElementById('filter-estoque').value = '';
    produtosFiltrados = [...produtos];
    renderizarTabela();
}

function renderizarTabela() {
    const tbody = document.getElementById('tabela-produtos');
    tbody.innerHTML = '';

    if (produtosFiltrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="px-8 py-12 text-center text-slate-400">Nenhum produto encontrado.</td></tr>';
    } else {
        produtosFiltrados.forEach(prod => adicionarProdutoNaTabela(prod));
    }

    atualizarTotalRegistros();
}

function adicionarProdutoNaTabela(produto) {
    const tbody = document.getElementById('tabela-produtos');
    const tr = document.createElement('tr');
    tr.classList.add('table-row', 'hover:bg-slate-50', 'border-b', 'border-slate-200');
    tr.dataset.produtoId = produto.id;

    const nomeCategoria = produto.categoria ? produto.categoria.nome : 'Sem Categoria';
    const estoqueClasse = produto.quantidadeAtual <= produto.estoqueMinimo
        ? 'text-red-600 font-bold'
        : 'text-slate-500';

    const nomeEscapado = produto.nome.replace(/'/g, "\\'");

    tr.innerHTML = `
        <td class="px-6 py-4 font-medium text-slate-900">${produto.nome}</td>
        <td class="px-6 py-4 text-slate-500">${produto.sku}</td>
        <td class="px-6 py-4"><span class="badge badge-cyan px-2 py-1 rounded bg-blue-100 text-blue-800 text-xs">${nomeCategoria}</span></td>
        <td class="px-6 py-4 text-slate-500">R$ ${parseFloat(produto.precoCusto || 0).toFixed(2)}</td>
        <td class="px-6 py-4 text-slate-500">R$ ${parseFloat(produto.precoVenda).toFixed(2)}</td>
        <td class="px-6 py-4 ${estoqueClasse}">${produto.quantidadeAtual}</td>
        <td class="px-6 py-4">
            <div class="flex gap-2">
                <button onclick="editarProduto(${produto.id})" class="text-blue-600 hover:text-blue-800 transition-colors" title="Editar">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                </button>
                <button onclick="excluirProduto(${produto.id}, '${nomeEscapado}')" class="text-red-600 hover:text-red-800 transition-colors" title="Excluir">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                </button>
            </div>
        </td>
    `;
    tbody.appendChild(tr);
}

// FUNÇÃO DE EDIÇÃO
window.editarProduto = async function(id) {
    const produto = produtos.find(p => p.id === id);

    if (!produto) {
        mostrarMensagem("Produto não encontrado.", 'error');
        return;
    }

    produtoEmEdicao = produto;

    document.getElementById('prod-nome').value = produto.nome;
    document.getElementById('prod-sku').value = produto.sku;
    document.getElementById('prod-descricao').value = produto.descricao || '';
    document.getElementById('prod-preco-custo').value = produto.precoCusto || 0;
    document.getElementById('prod-preco-venda').value = produto.precoVenda;
    document.getElementById('prod-estoque').value = produto.quantidadeAtual;
    document.getElementById('prod-estoque-minimo').value = produto.estoqueMinimo;

    atualizarSelectCategorias();
    atualizarSelectFornecedores();

    if (produto.categoria) {
        document.getElementById('prod-categoria').value = produto.categoria.id;
    }

    if (produto.fornecedorPadrao) {
        document.getElementById('prod-fornecedor').value = produto.fornecedorPadrao.id;
    }

    const modalTitle = document.querySelector('#modal-produto h3');
    if (modalTitle) {
        modalTitle.textContent = 'Editar Produto';
    }

    toggleModal('modal-produto');
}

// ===================================================================
// FUNÇÃO DE EXCLUSÃO DE PRODUTO - SEM ALERT, COM MENSAGENS BONITAS
// ===================================================================

window.excluirProduto = async function(id, nome) {
    // 1. MOSTRAR MODAL DE CONFIRMAÇÃO (sem alert feio)
    const confirmou = await mostrarModalConfirmacao(
        'Excluir Produto',
        `Deseja realmente excluir o produto "${nome}"?`,
        'Esta ação não pode ser desfeita!',
        'Excluir',
        'Cancelar'
    );

    if (!confirmou) {
        console.log('❌ Exclusão cancelada pelo usuário');
        return;
    }

    try {
        console.log(`🗑️ Excluindo produto ID: ${id}`);

        // 2. FAZER REQUISIÇÃO DELETE
        const response = await fetch(`/api/produtos/${id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
        });

        console.log(`📡 Response status: ${response.status}`);

        // 3. TRATAR RESPOSTA - SUCESSO (204)
        if (response.status === 204) {
            mostrarMensagemSucesso(
                '✅ Produto Excluído!',
                `O produto "${nome}" foi excluído com sucesso.`
            );
            await carregarProdutosDoBackend();
            return;
        }

        // 4. TRATAR RESPOSTA - PRODUTO TEM MOVIMENTAÇÕES (409)
        if (response.status === 409) {
            const errorData = await response.json();
            mostrarMensagemAviso(
                '⚠️ Não é Possível Excluir',
                errorData.mensagem
            );
            return;
        }

        // 5. TRATAR RESPOSTA - PRODUTO NÃO ENCONTRADO (404)
        if (response.status === 404) {
            const errorData = await response.json();
            mostrarMensagemErro(
                '❌ Produto Não Encontrado',
                errorData.mensagem
            );
            await carregarProdutosDoBackend();
            return;
        }

        // 6. TRATAR OUTROS ERROS
        try {
            const errorData = await response.json();
            mostrarMensagemErro(
                '❌ Erro ao Excluir',
                errorData.mensagem || `Erro HTTP ${response.status}`
            );
        } catch (e) {
            mostrarMensagemErro(
                '❌ Erro ao Excluir',
                `Erro inesperado: ${response.status}`
            );
        }

    } catch (error) {
        console.error("❌ Erro de rede:", error);
        mostrarMensagemErro(
            '🔌 Erro de Conexão',
            'Não foi possível conectar ao servidor. Verifique sua conexão.'
        );
    }
}

function atualizarFiltros() {
    const filterCat = document.getElementById('filter-categoria');
    if (filterCat && typeof categorias !== 'undefined') {
        const currentValue = filterCat.value;
        filterCat.innerHTML = '<option value="">Todas as Categorias</option>';
        categorias.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.nome;
            filterCat.appendChild(option);
        });
        filterCat.value = currentValue;
    }

    const filterForn = document.getElementById('filter-fornecedor');
    if (filterForn && typeof fornecedores !== 'undefined') {
        const currentValue = filterForn.value;
        filterForn.innerHTML = '<option value="">Todos os Fornecedores</option>';
        fornecedores.forEach(forn => {
            const option = document.createElement('option');
            option.value = forn.id;
            option.textContent = forn.razaoSocial;
            filterForn.appendChild(option);
        });
        filterForn.value = currentValue;
    }
}

function atualizarSelectCategorias() {
    const select = document.getElementById('prod-categoria');
    if (!select) return;
    select.innerHTML = '<option value="" disabled>Categoria *</option>';
    if (typeof categorias !== 'undefined' && categorias.length > 0) {
        categorias.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.nome;
            select.appendChild(option);
        });
    }
}

function atualizarSelectFornecedores() {
    const select = document.getElementById('prod-fornecedor');
    if (!select) return;
    select.innerHTML = '<option value="">Nenhum Fornecedor (Opcional)</option>';
    if (typeof fornecedores !== 'undefined' && fornecedores.length > 0) {
        fornecedores.forEach(forn => {
            const option = document.createElement('option');
            option.value = forn.id;
            option.textContent = forn.razaoSocial;
            select.appendChild(option);
        });
    }
}

window.tentarAbrirModalProduto = function() {
    produtoEmEdicao = null;

    const modalTitle = document.querySelector('#modal-produto h3');
    if (modalTitle) {
        modalTitle.textContent = 'Adicionar Produto';
    }

    if (typeof categorias === 'undefined' || categorias.length === 0) {
        mostrarMensagem("Atenção: Crie uma Categoria antes de adicionar produtos.", 'error');
        if (typeof toggleModal === 'function') toggleModal('modal-categoria');
    } else {
        document.getElementById('form-produto').reset();
        atualizarSelectCategorias();
        atualizarSelectFornecedores();
        toggleModal('modal-produto');
    }
}

function atualizarTotalRegistros() {
    const totalEl = document.getElementById('total-registros');
    if (totalEl) {
        totalEl.textContent = produtosFiltrados.length;
    }
}

function mostrarMensagem(msg, tipo = 'success') {
    const div = document.getElementById('mensagem-feedback');
    if (!div) return;
    div.className = 'fixed top-5 right-5 z-50 shadow-xl rounded-xl px-5 py-3 font-bold ' +
        (tipo === 'success' ? 'bg-green-500' : 'bg-red-500') +
        ' text-white';
    div.innerText = msg;
    div.style.display = 'block';
    setTimeout(() => div.style.display = 'none', 4000);
}

// ===================================================================
// MODAL DE CONFIRMAÇÃO VISUAL - SUBSTITUI O ALERT FEIO
// ===================================================================

function mostrarModalConfirmacao(titulo, mensagem, descricao, textoBotaoSim, textoBotaoNao) {
    return new Promise((resolve) => {
        // Criar overlay escuro
        const overlay = document.createElement('div');
        overlay.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm';
        overlay.style.animation = 'fadeIn 0.2s ease-out';

        // Criar modal
        const modal = document.createElement('div');
        modal.className = 'bg-white rounded-2xl shadow-2xl p-8 max-w-md mx-4 transform';
        modal.style.animation = 'scaleIn 0.2s ease-out';
        modal.innerHTML = `
            <div class="text-center">
                <!-- Ícone de alerta -->
                <div class="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                    <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                </div>

                <!-- Título -->
                <h3 class="text-2xl font-bold text-gray-900 mb-2">${titulo}</h3>

                <!-- Mensagem principal -->
                <p class="text-gray-700 mb-2 text-lg">${mensagem}</p>

                <!-- Descrição -->
                <p class="text-gray-500 text-sm mb-6">${descricao}</p>

                <!-- Botões -->
                <div class="flex gap-3">
                    <button id="btn-cancelar-modal" class="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors">
                        ${textoBotaoNao}
                    </button>
                    <button id="btn-confirmar-modal" class="flex-1 px-6 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors shadow-lg">
                        ${textoBotaoSim}
                    </button>
                </div>
            </div>
        `;

        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        // Focar no botão CANCELAR (mais seguro)
        setTimeout(() => document.getElementById('btn-cancelar-modal')?.focus(), 100);

        // EVENTO: Botão CONFIRMAR
        document.getElementById('btn-confirmar-modal').onclick = () => {
            overlay.style.animation = 'fadeOut 0.2s ease-in';
            setTimeout(() => {
                overlay.remove();
                resolve(true);
            }, 200);
        };

        // EVENTO: Botão CANCELAR
        document.getElementById('btn-cancelar-modal').onclick = () => {
            overlay.style.animation = 'fadeOut 0.2s ease-in';
            setTimeout(() => {
                overlay.remove();
                resolve(false);
            }, 200);
        };

        // EVENTO: ESC para cancelar
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                overlay.style.animation = 'fadeOut 0.2s ease-in';
                setTimeout(() => {
                    overlay.remove();
                    resolve(false);
                }, 200);
                document.removeEventListener('keydown', handleEsc);
            }
        };
        document.addEventListener('keydown', handleEsc);

        // EVENTO: Clicar fora do modal para cancelar
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.style.animation = 'fadeOut 0.2s ease-in';
                setTimeout(() => {
                    overlay.remove();
                    resolve(false);
                }, 200);
            }
        });
    });
}

// ===================================================================
// FUNÇÕES DE MENSAGENS TOAST (Substituem os alerts)
// ===================================================================

// MENSAGEM DE SUCESSO (Verde)
function mostrarMensagemSucesso(titulo, mensagem) {
    mostrarToast(titulo, mensagem, 'success');
}

// MENSAGEM DE AVISO (Amarelo - quando tem movimentações)
function mostrarMensagemAviso(titulo, mensagem) {
    mostrarToast(titulo, mensagem, 'warning');
}

// MENSAGEM DE ERRO (Vermelho)
function mostrarMensagemErro(titulo, mensagem) {
    mostrarToast(titulo, mensagem, 'error');
}

// ===================================================================
// FUNÇÃO PRINCIPAL DE TOAST
// ===================================================================

function mostrarToast(titulo, mensagem, tipo) {
    // Configurações de cores e ícones por tipo
    const config = {
        success: {
            bg: 'bg-green-500',
            icon: 'M5 13l4 4L19 7'
        },
        warning: {
            bg: 'bg-yellow-500',
            icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
        },
        error: {
            bg: 'bg-red-500',
            icon: 'M6 18L18 6M6 6l12 12'
        }
    };

    const cores = config[tipo] || config.error;

    // Criar elemento toast
    const toast = document.createElement('div');
    toast.className = `fixed top-24 right-6 ${cores.bg} text-white px-6 py-4 rounded-xl shadow-2xl max-w-md z-50`;
    toast.style.animation = 'slideInRight 0.3s ease-out';

    toast.innerHTML = `
        <div class="flex items-start gap-4">
            <!-- Ícone -->
            <div class="flex-shrink-0">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${cores.icon}"/>
                </svg>
            </div>

            <!-- Conteúdo -->
            <div class="flex-1">
                <p class="font-bold text-lg mb-1">${titulo}</p>
                <p class="text-sm opacity-90">${mensagem}</p>
            </div>

            <!-- Botão fechar -->
            <button onclick="this.parentElement.parentElement.remove()" class="flex-shrink-0 text-white hover:text-gray-200 transition-colors">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
            </button>
        </div>
    `;

    // Adicionar ao body
    document.body.appendChild(toast);

    // Auto-remover após 5 segundos
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => toast.remove(), 300);
    }, 5000);

    // Adicionar CSS de animações (apenas uma vez)
    adicionarAnimacoesCSS();
}

// ===================================================================
// ADICIONAR ANIMAÇÕES CSS
// ===================================================================

function adicionarAnimacoesCSS() {
    // Verificar se já foi adicionado
    if (document.getElementById('toast-animations-css')) {
        return;
    }

    const style = document.createElement('style');
    style.id = 'toast-animations-css';
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }

        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }

        @keyframes fadeIn {
            from {
                opacity: 0;
            }
            to {
                opacity: 1;
            }
        }

        @keyframes fadeOut {
            from {
                opacity: 1;
            }
            to {
                opacity: 0;
            }
        }

        @keyframes scaleIn {
            from {
                transform: scale(0.9);
                opacity: 0;
            }
            to {
                transform: scale(1);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
}