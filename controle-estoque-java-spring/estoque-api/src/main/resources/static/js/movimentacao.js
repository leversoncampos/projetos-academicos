// movimentacao.js - Gerenciamento de Movimentações de Estoque COMPLETO

let produtos = [];

// Carregar dados do usuário
function carregarDadosUsuario() {
    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado') || '{}');

    if (usuarioLogado.nome) {
        document.getElementById('user-name').textContent = usuarioLogado.nome.split(' ')[0];
        document.getElementById('user-email').textContent = usuarioLogado.login || usuarioLogado.email;
        document.getElementById('user-initial').textContent = usuarioLogado.nome.charAt(0).toUpperCase();
    }
}

// Carregar produtos para autocomplete
async function carregarProdutos() {
    try {
        const response = await fetch('/api/produtos');
        if (response.ok) {
            produtos = await response.json();
            console.log('✅ Produtos carregados:', produtos.length);
            popularDatalistsProdutos();
        }
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
    }
}

// Popular datalists com produtos
function popularDatalistsProdutos() {
    const datalists = [
        'produtos-list-entrada',
        'produtos-list-saida',
        'produtos-list-ajuste'
    ];

    datalists.forEach(id => {
        const datalist = document.getElementById(id);
        if (datalist) {
            datalist.innerHTML = '';
            produtos.forEach(produto => {
                const option = document.createElement('option');
                option.value = `${produto.sku} - ${produto.nome}`;
                option.dataset.sku = produto.sku;
                datalist.appendChild(option);
            });
        }
    });
}

function mostrarMensagem(msg, tipo = 'success') {
    const div = document.getElementById('mensagem-feedback');
    if (!div) return;
    div.className = 'fixed top-5 right-5 z-50 shadow-xl rounded-xl px-5 py-3 font-bold ' +
        (tipo === 'success' ? 'bg-green-500' : 'bg-red-500') +
        ' text-white';
    div.innerText = msg;
    div.style.display = 'block';
    setTimeout(() => div.style.display = 'none', 3000);
}

function abrirModalEntrada() {
    toggleModal('modal-entrada');
}

function abrirModalSaida() {
    toggleModal('modal-saida');
}

function abrirModalAjuste() {
    toggleModal('modal-ajuste');
}

function fecharModal(modalId) {
    toggleModal(modalId);
    limparFormulario(modalId);
}

function toggleModal(modalID) {
    const modal = document.getElementById(modalID);
    if (modal) {
        modal.classList.toggle('opacity-0');
        modal.classList.toggle('pointer-events-none');
        document.body.classList.toggle('modal-active');
    }
}

function limparFormulario(modalId) {
    if (modalId === 'modal-entrada') {
        document.getElementById('form-entrada').reset();
        document.getElementById('entrada-info-produto').classList.add('hidden');
    } else if (modalId === 'modal-saida') {
        document.getElementById('form-saida').reset();
        document.getElementById('saida-info-produto').classList.add('hidden');
    } else if (modalId === 'modal-ajuste') {
        document.getElementById('form-ajuste').reset();
        document.getElementById('ajuste-info-produto').classList.add('hidden');
    }
}

// Buscar produto e exibir informações
function buscarProdutoPorTexto(texto) {
    // Extrair SKU se formato for "SKU123 - Nome Produto"
    const sku = texto.includes(' - ') ? texto.split(' - ')[0] : texto;
    return produtos.find(p => p.sku.toLowerCase() === sku.toLowerCase() || p.nome.toLowerCase() === texto.toLowerCase());
}

// Configurar busca de produto para ENTRADA
function configurarBuscaEntrada() {
    const input = document.getElementById('entrada-busca-produto');
    input.addEventListener('input', function() {
        const produto = buscarProdutoPorTexto(this.value);
        if (produto) {
            document.getElementById('entrada-sku').value = produto.sku;
            document.getElementById('entrada-produto-nome').textContent = `${produto.nome} (${produto.sku})`;
            document.getElementById('entrada-produto-estoque').textContent = produto.quantidadeAtual;
            document.getElementById('entrada-info-produto').classList.remove('hidden');
        } else {
            document.getElementById('entrada-info-produto').classList.add('hidden');
        }
    });
}

// Configurar busca de produto para SAÍDA
function configurarBuscaSaida() {
    const input = document.getElementById('saida-busca-produto');
    input.addEventListener('input', function() {
        const produto = buscarProdutoPorTexto(this.value);
        if (produto) {
            document.getElementById('saida-sku').value = produto.sku;
            document.getElementById('saida-produto-nome').textContent = `${produto.nome} (${produto.sku})`;
            document.getElementById('saida-produto-estoque').textContent = produto.quantidadeAtual;
            document.getElementById('saida-info-produto').classList.remove('hidden');
        } else {
            document.getElementById('saida-info-produto').classList.add('hidden');
        }
    });
}

// Configurar busca de produto para AJUSTE
function configurarBuscaAjuste() {
    const input = document.getElementById('ajuste-busca-produto');
    input.addEventListener('input', function() {
        const produto = buscarProdutoPorTexto(this.value);
        if (produto) {
            document.getElementById('ajuste-sku').value = produto.sku;
            document.getElementById('ajuste-produto-nome').textContent = `${produto.nome} (${produto.sku})`;
            document.getElementById('ajuste-produto-estoque').textContent = produto.quantidadeAtual;
            document.getElementById('ajuste-info-produto').classList.remove('hidden');
        } else {
            document.getElementById('ajuste-info-produto').classList.add('hidden');
        }
    });
}

// Obter ID do usuário do localStorage
function obterIdUsuario() {
    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado') || '{}');
    return usuarioLogado.id || 1; // Default 1 se não encontrar
}

function setupForms() {
    // Form Entrada
    const formEntrada = document.getElementById('form-entrada');
    if (formEntrada) {
        formEntrada.addEventListener('submit', async (e) => {
            e.preventDefault();

            const sku = document.getElementById('entrada-sku').value.trim();
            const quantidade = parseInt(document.getElementById('entrada-quantidade').value);
            const justificativa = document.getElementById('entrada-justificativa').value.trim();
            const idUsuario = obterIdUsuario();

            if (!sku) {
                mostrarMensagem("Selecione um produto.", 'error');
                return;
            }

            if (!quantidade || quantidade <= 0) {
                mostrarMensagem("Informe uma quantidade válida.", 'error');
                return;
            }

            if (!justificativa) {
                mostrarMensagem("Informe a justificativa.", 'error');
                return;
            }

            const payload = {
                sku: sku,
                quantidade: quantidade,
                idUsuario: idUsuario,
                justificativa: justificativa
            };

            try {
                console.log('📤 Enviando entrada:', payload);
                const response = await fetch('/api/estoque/entradas', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    mostrarMensagem(`✅ Entrada de ${quantidade} unidades registrada com sucesso!`, 'success');
                    formEntrada.reset();
                    fecharModal('modal-entrada');
                    // Recarregar produtos para atualizar estoque
                    await carregarProdutos();
                } else {
                    const erro = await response.text();
                    console.error('❌ Erro:', erro);
                    mostrarMensagem(`Erro: ${erro}`, 'error');
                }
            } catch (error) {
                console.error("❌ Erro de rede:", error);
                mostrarMensagem("Erro de conexão com o servidor.", 'error');
            }
        });
    }

    // Form Saída
        const formSaida = document.getElementById('form-saida');
        if (formSaida) {
            formSaida.addEventListener('submit', async (e) => {
                e.preventDefault();

                const sku = document.getElementById('saida-sku').value.trim();
                const quantidade = parseInt(document.getElementById('saida-quantidade').value);
                const justificativa = document.getElementById('saida-justificativa').value.trim();
                const idUsuario = obterIdUsuario();

                if (!sku) {
                    mostrarMensagem("Selecione um produto.", 'error');
                    return;
                }

                if (!quantidade || quantidade <= 0) {
                    mostrarMensagem("Informe uma quantidade válida.", 'error');
                    return;
                }

                if (!justificativa) {
                    mostrarMensagem("Informe a justificativa.", 'error');
                    return;
                }

                // VALIDAÇÃO ADICIONAL: Verificar estoque disponível ANTES de enviar
                const produtoSelecionado = produtos.find(p => p.sku === sku);
                if (produtoSelecionado && quantidade > produtoSelecionado.quantidadeAtual) {
                    mostrarMensagemEstoqueInsuficiente(
                        produtoSelecionado.nome,
                        produtoSelecionado.quantidadeAtual,
                        quantidade
                    );
                    return;
                }

                const payload = {
                    sku: sku,
                    quantidade: quantidade,
                    idUsuario: idUsuario,
                    justificativa: justificativa
                };

                try {
                    console.log('📤 Enviando saída:', payload);
                    const response = await fetch('/api/estoque/saidas', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });

                    if (response.ok) {
                        mostrarMensagem(`✅ Saída de ${quantidade} unidades registrada com sucesso!`, 'success');
                        formSaida.reset();
                        fecharModal('modal-saida');
                        await carregarProdutos();
                    } else {
                        // TRATAMENTO DE ERRO DO BACKEND
                        const erro = await response.text();
                        console.error('❌ Erro:', erro);

                        // Verificar se é erro de estoque insuficiente
                        if (erro.includes('Estoque insuficiente') || erro.includes('insuficiente')) {
                            mostrarMensagemEstoqueInsuficienteCompleta(erro);
                        } else {
                            mostrarMensagem(`Erro: ${erro}`, 'error');
                        }
                    }
                } catch (error) {
                    console.error("❌ Erro de rede:", error);
                    mostrarMensagem("Erro de conexão com o servidor.", 'error');
                }
            });
        }

    // Form Ajuste
    const formAjuste = document.getElementById('form-ajuste');
    if (formAjuste) {
        formAjuste.addEventListener('submit', async (e) => {
            e.preventDefault();

            const sku = document.getElementById('ajuste-sku').value.trim();
            const novaQuantidade = parseInt(document.getElementById('ajuste-nova-quantidade').value);
            const justificativa = document.getElementById('ajuste-justificativa').value.trim();
            const idUsuario = obterIdUsuario();

            if (!sku) {
                mostrarMensagem("Selecione um produto.", 'error');
                return;
            }

            if (novaQuantidade < 0) {
                mostrarMensagem("Quantidade não pode ser negativa.", 'error');
                return;
            }

            if (!justificativa) {
                mostrarMensagem("Informe a justificativa.", 'error');
                return;
            }

            const payload = {
                sku: sku,
                novaQuantidade: novaQuantidade,
                idUsuario: idUsuario,
                justificativa: justificativa
            };

            try {
                console.log('📤 Enviando ajuste:', payload);
                const response = await fetch('/api/estoque/ajustes', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    mostrarMensagem(`✅ Ajuste para ${novaQuantidade} unidades registrado com sucesso!`, 'success');
                    formAjuste.reset();
                    fecharModal('modal-ajuste');
                    await carregarProdutos();
                } else {
                    const erro = await response.text();
                    console.error('❌ Erro:', erro);
                    mostrarMensagem(`Erro: ${erro}`, 'error');
                }
            } catch (error) {
                console.error("❌ Erro de rede:", error);
                mostrarMensagem("Erro de conexão com o servidor.", 'error');
            }
        });
    }
}

function setupOverlays() {
    const overlays = document.querySelectorAll('.modal-overlay');
    overlays.forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                const modal = overlay.closest('.modal');
                if (modal) {
                    modal.classList.add('opacity-0');
                    modal.classList.add('pointer-events-none');
                    document.body.classList.remove('modal-active');
                    const modalId = modal.id;
                    limparFormulario(modalId);
                }
            }
        });
    });
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    console.log('🔄 Inicializando página de movimentações...');
    carregarDadosUsuario();
    carregarProdutos();
    configurarBuscaEntrada();
    configurarBuscaSaida();
    configurarBuscaAjuste();
    setupForms();
    setupOverlays();
});

// ===================================================================
// MENSAGENS ESPECIAIS PARA ESTOQUE INSUFICIENTE
// ===================================================================

/**
 * Exibir mensagem de estoque insuficiente (validação frontend)
 */
function mostrarMensagemEstoqueInsuficiente(nomeProduto, estoqueAtual, quantidadeTentada) {
    const modal = criarModalAviso(
        '⚠️ Estoque Insuficiente',
        `O produto "${nomeProduto}" possui apenas ${estoqueAtual} unidade(s) em estoque.`,
        `Você tentou dar saída de ${quantidadeTentada} unidade(s). Por favor, reduza a quantidade para no máximo ${estoqueAtual}.`,
        'Entendi'
    );
    document.body.appendChild(modal);
}

/**
 * Exibir mensagem de estoque insuficiente (erro do backend)
 */
function mostrarMensagemEstoqueInsuficienteCompleta(mensagemErro) {
    // Extrair informações da mensagem de erro
    const match = mensagemErro.match(/Disponível: (\d+)/);
    const estoqueDisponivel = match ? match[1] : 'quantidade insuficiente';

    const modal = criarModalAviso(
        '⚠️ Estoque Insuficiente',
        'Não foi possível realizar a saída de estoque.',
        mensagemErro,
        'Entendi'
    );
    document.body.appendChild(modal);
}

/**
 * Criar modal de aviso customizado
 */
function criarModalAviso(titulo, mensagem, descricao, textoBotao) {
    // Criar overlay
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
            <div class="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
                <svg class="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                </svg>
            </div>

            <!-- Título -->
            <h3 class="text-2xl font-bold text-gray-900 mb-2">${titulo}</h3>

            <!-- Mensagem principal -->
            <p class="text-gray-700 mb-3 text-lg font-semibold">${mensagem}</p>

            <!-- Descrição -->
            <p class="text-gray-600 text-sm mb-6 bg-yellow-50 p-3 rounded-lg border border-yellow-200">${descricao}</p>

            <!-- Botão -->
            <button id="btn-fechar-aviso" class="w-full px-6 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-xl font-semibold hover:from-yellow-600 hover:to-yellow-700 transition-all shadow-lg">
                ${textoBotao}
            </button>
        </div>
    `;

    overlay.appendChild(modal);

    // Evento de fechar
    document.getElementById('btn-fechar-aviso')?.addEventListener('click', () => {
        overlay.style.animation = 'fadeOut 0.2s ease-in';
        setTimeout(() => overlay.remove(), 200);
    });

    // Fechar com ESC
    const handleEsc = (e) => {
        if (e.key === 'Escape') {
            overlay.style.animation = 'fadeOut 0.2s ease-in';
            setTimeout(() => overlay.remove(), 200);
            document.removeEventListener('keydown', handleEsc);
        }
    };
    document.addEventListener('keydown', handleEsc);

    // Fechar clicando fora
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            overlay.style.animation = 'fadeOut 0.2s ease-in';
            setTimeout(() => overlay.remove(), 200);
        }
    });

    return overlay;
}

// Adicionar animações CSS (se ainda não existirem)
if (!document.getElementById('modal-animations-css')) {
    const style = document.createElement('style');
    style.id = 'modal-animations-css';
    style.textContent = `
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes fadeOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
        @keyframes scaleIn {
            from { transform: scale(0.9); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
}