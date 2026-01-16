// categoria.js - Gerenciamento de Categorias SEM AUTENTICAÇÃO

let categorias = [];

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

// Buscar categorias do backend - SEM AUTENTICAÇÃO
async function buscarCategorias() {
    try {
        console.log("🔄 Carregando categorias...");
        const res = await fetch('/api/categorias');

        if (res.ok) {
            categorias = await res.json();
            console.log("✅ Categorias carregadas:", categorias.length);
        } else {
            console.error("❌ Erro ao buscar categorias. Status:", res.status);
            categorias = [];
        }
    } catch (e) {
        console.error("❌ Erro ao buscar categorias:", e);
        categorias = [];
        mostrarMensagem("Erro ao buscar categorias.", 'error');
    }
}

// Cadastro de categoria via API - SEM AUTENTICAÇÃO
async function criarCategoriaAPI(nome) {
    try {
        const res = await fetch('/api/categorias', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome })
        });

        if (res.ok) {
            const categoriaSalva = await res.json();
            categorias.push(categoriaSalva);
            mostrarMensagem(`✅ Categoria "${nome}" criada!`, 'success');
            return true;
        } else {
            const erro = await res.text();
            mostrarMensagem(erro || 'Erro ao criar categoria.', 'error');
            return false;
        }
    } catch (e) {
        console.error("❌ Erro ao criar categoria:", e);
        mostrarMensagem("Erro ao conectar ao servidor.", 'error');
        return false;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    console.log("📦 Iniciando módulo de categorias...");
    buscarCategorias();

    const formCategoria = document.getElementById('form-categoria');
    if (formCategoria) {
        formCategoria.addEventListener('submit', async (e) => {
            e.preventDefault();

            const nomeInput = document.getElementById('cat-nome');
            const nome = nomeInput.value.trim();

            if (!nome) {
                mostrarMensagem("Nome da categoria obrigatório.", 'error');
                return;
            }

            if (categorias.some(c => c.nome.toLowerCase().trim() === nome.toLowerCase().trim())) {
                mostrarMensagem("Já existe uma categoria com esse nome.", 'error');
                return;
            }

            const sucesso = await criarCategoriaAPI(nome);

            if (sucesso) {
                nomeInput.value = '';
                if (typeof toggleModal === 'function') {
                    toggleModal('modal-categoria');
                }
            }
        });
    }
});
