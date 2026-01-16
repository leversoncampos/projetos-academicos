// ui.js - Funções de Interface e Modais

// Função global para abrir/fechar modais
function toggleModal(modalID) {
    const modal = document.getElementById(modalID);
    if (!modal) {
        console.error(`Modal ${modalID} não encontrado`);
        return;
    }

    modal.classList.toggle('opacity-0');
    modal.classList.toggle('pointer-events-none');
    document.body.classList.toggle('modal-active');

    // Se estiver fechando, limpar o estado de edição
    if (modal.classList.contains('opacity-0')) {
        if (modalID === 'modal-produto' && typeof produtoEmEdicao !== 'undefined') {
            produtoEmEdicao = null;
            const modalTitle = modal.querySelector('h3');
            if (modalTitle) {
                modalTitle.textContent = 'Adicionar Produto';
            }
        }
    }
}

// Configurar botões de fechar modal
document.addEventListener('DOMContentLoaded', () => {
    // Botões de abrir modais
    document.getElementById('btn-abrir-categoria')?.addEventListener('click', () => {
        toggleModal('modal-categoria');
    });

    document.getElementById('btn-abrir-fornecedor')?.addEventListener('click', () => {
        toggleModal('modal-fornecedor');
    });

    document.getElementById('btn-abrir-produto')?.addEventListener('click', () => {
        if (typeof tentarAbrirModalProduto === 'function') {
            tentarAbrirModalProduto();
        } else {
            toggleModal('modal-produto');
        }
    });

    // Botões de fechar modal (X ou Cancelar)
    document.querySelectorAll('.btn-fechar-modal').forEach(btn => {
        btn.addEventListener('click', function() {
            const modalId = this.dataset.modal || this.closest('.modal')?.id;
            if (modalId) {
                toggleModal(modalId);
            }
        });
    });

    // Fechar modal ao clicar no overlay
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                const modal = overlay.closest('.modal');
                if (modal) {
                    toggleModal(modal.id);
                }
            }
        });
    });

    // Fechar modais com ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modalsAbertos = document.querySelectorAll('.modal:not(.opacity-0)');
            modalsAbertos.forEach(modal => {
                toggleModal(modal.id);
            });
        }
    });
});

// Função para mostrar mensagens de feedback
function mostrarMensagem(msg, tipo = 'success') {
    const div = document.getElementById('mensagem-feedback');
    if (!div) return;

    div.className = 'fixed top-5 right-5 z-50 shadow-xl rounded-xl px-5 py-3 font-bold ' +
        (tipo === 'success' ? 'bg-green-500' : 'bg-red-500') +
        ' text-white';
    div.innerText = msg;
    div.style.display = 'block';

    setTimeout(() => {
        div.style.display = 'none';
    }, 4000);
}

// Exportar funções para uso global
window.toggleModal = toggleModal;
window.mostrarMensagem = mostrarMensagem;