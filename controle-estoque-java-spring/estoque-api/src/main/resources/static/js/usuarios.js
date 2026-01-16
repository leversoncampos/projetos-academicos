// usuarios.js - Gerenciamento de Usuários (APENAS ADMIN)

let usuarios = [];
let usuariosFiltrados = [];
let usuarioEmEdicao = null;

// Carregar dados do usuário logado
function carregarDadosUsuario() {
    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado') || '{}');

    // VERIFICAR SE É ADMINISTRADOR
    if (usuarioLogado.perfil !== 'ADMINISTRADOR') {
        alert('⛔ Acesso Negado! Apenas administradores podem acessar esta página.');
        window.location.href = 'pagina-inicial.html';
        return;
    }

    if (usuarioLogado.nome) {
        document.getElementById('user-name').textContent = usuarioLogado.nome.split(' ')[0];
        document.getElementById('user-email').textContent = usuarioLogado.login || usuarioLogado.email;
        document.getElementById('user-initial').textContent = usuarioLogado.nome.charAt(0).toUpperCase();
    }
}

// Carregar usuários do backend
async function carregarUsuarios() {
    try {
        console.log('📥 Carregando usuários...');
        const response = await fetch('/api/usuarios');

        if (response.ok) {
            usuarios = await response.json();
            usuariosFiltrados = [...usuarios];
            console.log(`✅ ${usuarios.length} usuários carregados`);
            renderizarTabela();
        } else {
            console.error('❌ Erro ao carregar usuários:', response.status);
            mostrarMensagem('Erro ao carregar usuários.', 'error');
        }
    } catch (error) {
        console.error('❌ Erro de rede:', error);
        mostrarMensagem('Erro de conexão com o servidor.', 'error');
    }
}

// Renderizar tabela de usuários
function renderizarTabela() {
    const tbody = document.getElementById('tabela-usuarios');
    tbody.innerHTML = '';

    if (usuariosFiltrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="px-8 py-12 text-center text-slate-400">Nenhum usuário encontrado.</td></tr>';
        document.getElementById('total-registros').textContent = '0';
        return;
    }

    usuariosFiltrados.forEach(usuario => {
        const tr = document.createElement('tr');
        tr.classList.add('table-row', 'hover:bg-slate-50');

        const perfilBadge = usuario.perfil === 'ADMINISTRADOR'
            ? '<span class="badge badge-admin">Administrador</span>'
            : '<span class="badge badge-gestor">Gestor de Estoque</span>';

        const nomeEscapado = usuario.nome.replace(/'/g, "\\'");

        tr.innerHTML = `
            <td class="px-8 py-4 font-medium text-slate-900">${usuario.nome}</td>
            <td class="px-8 py-4 text-slate-600">${usuario.login}</td>
            <td class="px-8 py-4">${perfilBadge}</td>
            <td class="px-8 py-4">
                <div class="flex gap-2">
                    <button onclick="editarUsuario(${usuario.id})" class="text-blue-600 hover:text-blue-800 transition-colors" title="Editar">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                    </button>
                    <button onclick="excluirUsuario(${usuario.id}, '${nomeEscapado}')" class="text-red-600 hover:text-red-800 transition-colors" title="Excluir">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });

    document.getElementById('total-registros').textContent = usuariosFiltrados.length;
}

// Aplicar filtros de busca
function aplicarFiltros() {
    const busca = document.getElementById('search-input')?.value.toLowerCase() || '';

    usuariosFiltrados = usuarios.filter(usuario => {
        return usuario.nome.toLowerCase().includes(busca) ||
               usuario.login.toLowerCase().includes(busca);
    });

    renderizarTabela();
}

// Abrir modal para CRIAR novo usuário
function abrirModalNovoUsuario() {
    usuarioEmEdicao = null;
    document.getElementById('modal-title').textContent = 'Novo Usuário';
    document.getElementById('form-usuario').reset();
    document.getElementById('usuario-id').value = '';
    document.getElementById('senha-hint').textContent = 'A senha é obrigatória para novos usuários';
    document.getElementById('usuario-senha').required = true;
    toggleModal('modal-usuario');
}

// Editar usuário existente
window.editarUsuario = async function(id) {
    const usuario = usuarios.find(u => u.id === id);

    if (!usuario) {
        mostrarMensagem('Usuário não encontrado.', 'error');
        return;
    }

    usuarioEmEdicao = usuario;

    document.getElementById('modal-title').textContent = 'Editar Usuário';
    document.getElementById('usuario-id').value = usuario.id;
    document.getElementById('usuario-nome').value = usuario.nome;
    document.getElementById('usuario-login').value = usuario.login;
    document.getElementById('usuario-perfil').value = usuario.perfil;
    document.getElementById('usuario-senha').value = '';
    document.getElementById('senha-hint').textContent = 'Deixe em branco para manter a senha atual';
    document.getElementById('usuario-senha').required = false;

    toggleModal('modal-usuario');
}

// Excluir usuário
window.excluirUsuario = async function(id, nome) {
    const confirmou = confirm(` Tem certeza que deseja excluir o usuário "${nome}"?\n\nEsta ação não pode ser desfeita!`);

    if (!confirmou) {
        return;
    }

    try {
        console.log(`🗑️ Excluindo usuário ID: ${id}`);
        const response = await fetch(`/api/usuarios/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            mostrarMensagem(`✅ Usuário "${nome}" excluído com sucesso!`, 'success');
            await carregarUsuarios();
        } else {
            const erro = await response.text();
            mostrarMensagem(`Erro: ${erro}`, 'error');
        }
    } catch (error) {
        console.error('❌ Erro ao excluir:', error);
        mostrarMensagem('Erro de conexão com o servidor.', 'error');
    }
}

// Submeter formulário (criar ou editar)
document.addEventListener('DOMContentLoaded', () => {
    carregarDadosUsuario();
    carregarUsuarios();

    // Busca em tempo real
    document.getElementById('search-input')?.addEventListener('input', aplicarFiltros);

    // Botão abrir modal
    document.getElementById('btn-abrir-usuario')?.addEventListener('click', abrirModalNovoUsuario);

    // Submit do formulário
    const formUsuario = document.getElementById('form-usuario');
    if (formUsuario) {
        formUsuario.addEventListener('submit', async (e) => {
            e.preventDefault();

            const id = document.getElementById('usuario-id').value;
            const nome = document.getElementById('usuario-nome').value.trim();
            const login = document.getElementById('usuario-login').value.trim();
            const perfil = document.getElementById('usuario-perfil').value;
            const senha = document.getElementById('usuario-senha').value;

            if (!nome || !login || !perfil) {
                mostrarMensagem('Preencha todos os campos obrigatórios.', 'error');
                return;
            }

            // CRIAR NOVO USUÁRIO
            if (!id) {
                if (!senha) {
                    mostrarMensagem('A senha é obrigatória para novos usuários.', 'error');
                    return;
                }

                const payload = {
                    nome: nome,
                    login: login,
                    senha: senha,
                    confirmarSenha: senha,
                    perfil: perfil
                };

                try {
                    const response = await fetch('/api/usuarios/cadastro', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });

                    if (response.ok) {
                        mostrarMensagem(`✅ Usuário "${nome}" criado com sucesso!`, 'success');
                        await carregarUsuarios();
                        toggleModal('modal-usuario');
                    } else {
                        const erro = await response.text();
                        mostrarMensagem(`Erro: ${erro}`, 'error');
                    }
                } catch (error) {
                    console.error('❌ Erro ao criar usuário:', error);
                    mostrarMensagem('Erro de conexão com o servidor.', 'error');
                }
            }
            // ATUALIZAR USUÁRIO EXISTENTE
            else {
                const payload = {
                    nome: nome,
                    login: login,
                    perfil: perfil
                };

                // Adicionar senha apenas se foi preenchida
                if (senha) {
                    payload.senha = senha;
                }

                try {
                    const response = await fetch(`/api/usuarios/${id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });

                    if (response.ok) {
                        mostrarMensagem(`✅ Usuário "${nome}" atualizado com sucesso!`, 'success');
                        await carregarUsuarios();
                        toggleModal('modal-usuario');
                    } else {
                        const erro = await response.text();
                        mostrarMensagem(`Erro: ${erro}`, 'error');
                    }
                } catch (error) {
                    console.error('❌ Erro ao atualizar usuário:', error);
                    mostrarMensagem('Erro de conexão com o servidor.', 'error');
                }
            }
        });
    }
});

// Função de mensagens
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