// fornecedor.js - Gerenciamento de Fornecedores SEM AUTENTICAÇÃO

let fornecedores = [];

function mostrarMensagemFornecedor(msg, tipo = 'success') {
    const div = document.getElementById('mensagem-feedback');
    if (!div) return;
    div.className = 'fixed top-5 right-5 z-50 shadow-xl rounded-xl px-5 py-3 font-bold ' +
        (tipo === 'success' ? 'bg-green-500' : 'bg-red-500') +
        ' text-white';
    div.innerText = msg;
    div.style.display = 'block';
    setTimeout(() => div.style.display = 'none', 3000);
}

// Buscar fornecedores do backend - SEM AUTENTICAÇÃO
async function buscarFornecedores() {
    try {
        console.log("🔄 Carregando fornecedores...");
        const res = await fetch('/api/fornecedores');

        if (res.ok) {
            fornecedores = await res.json();
            console.log("✅ Fornecedores carregados:", fornecedores.length);
        } else {
            console.error("❌ Erro ao buscar fornecedores. Status:", res.status);
            fornecedores = [];
        }
    } catch (e) {
        console.error("❌ Erro ao buscar fornecedores:", e);
        fornecedores = [];
        console.warn("⚠️ Não foi possível carregar fornecedores");
    }
}

// Cadastro de fornecedor via API - SEM AUTENTICAÇÃO
async function criarFornecedorAPI(fornecedor) {
    try {
        const res = await fetch('/api/fornecedores', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fornecedor)
        });

        if (res.ok) {
            const fornecedorSalvo = await res.json();
            fornecedores.push(fornecedorSalvo);
            mostrarMensagemFornecedor(`✅ Fornecedor "${fornecedor.razaoSocial}" criado!`, 'success');
            return true;
        } else {
            const erro = await res.text();
            mostrarMensagemFornecedor(erro || 'Erro ao criar fornecedor.', 'error');
            return false;
        }
    } catch (e) {
        console.error("❌ Erro ao criar fornecedor:", e);
        mostrarMensagemFornecedor("Erro ao conectar ao servidor.", 'error');
        return false;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    console.log("📦 Iniciando módulo de fornecedores...");
    buscarFornecedores();

    const formFornecedor = document.getElementById('form-fornecedor');
    if (formFornecedor) {
        formFornecedor.addEventListener('submit', async (e) => {
            e.preventDefault();

            const razaoSocial = document.getElementById('forn-razao-social').value.trim();
            const cnpj = document.getElementById('forn-cnpj').value.trim();
            const contatoNome = document.getElementById('forn-contato')?.value.trim() || "";
            const telefone = document.getElementById('forn-telefone')?.value.trim() || "";

            if (!razaoSocial) {
                mostrarMensagemFornecedor("Razão Social é obrigatória.", 'error');
                return;
            }
            if (!cnpj) {
                mostrarMensagemFornecedor("CNPJ é obrigatório.", 'error');
                return;
            }
            const cnpjLimpo = cnpj.replace(/\D/g, '');
            if (fornecedores.some(f => f.cnpj && f.cnpj.replace(/\D/g, '') === cnpjLimpo)) {
                mostrarMensagemFornecedor("Já existe um fornecedor com esse CNPJ.", 'error');
                return;
            }

            const fornecedor = {
                razaoSocial,
                cnpj,
                contatoNome,
                telefone
            };

            const sucesso = await criarFornecedorAPI(fornecedor);

            if (sucesso) {
                formFornecedor.reset();
                if (typeof toggleModal === 'function') {
                    toggleModal('modal-fornecedor');
                }
            }
        });
    }
});
