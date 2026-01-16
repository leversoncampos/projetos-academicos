// login.js - Sistema de Login COM REDIRECIONAMENTO CORRETO POR PERFIL

document.addEventListener("DOMContentLoaded", () => {
    console.log('Página de login carregada');

    const loginForm = document.getElementById("loginForm");
    const alertBox = document.getElementById("alert");

    if (!loginForm) {
        console.error('Formulário de login não encontrado');
        return;
    }

    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        console.log('Tentando fazer login...');

        const login = document.getElementById("login").value.trim();
        const senha = document.getElementById("senha").value;

        if (!login || !senha) {
            showAlert('Preencha todos os campos.', 'error');
            return;
        }

        const loginDTO = {
            login: login,
            senha: senha
        };

        try {
            console.log('Enviando requisição de login...');
            const response = await fetch('/api/usuarios/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(loginDTO)
            });

            console.log('Resposta recebida:', response.status);

            if (response.ok) {
                let data;
                const contentType = response.headers.get("content-type");

                if (contentType && contentType.indexOf("application/json") !== -1) {
                    data = await response.json();
                } else {
                    const texto = await response.text();
                    data = { mensagem: texto };
                }

                console.log('Login bem-sucedido:', data);

                // Salvar dados do usuário no localStorage
                const usuarioLogado = {
                    id: data.userId || 1,
                    nome: data.nome || login.split('@')[0],
                    login: login,
                    email: login,
                    perfil: data.perfil || 'GESTOR_ESTOQUE'
                };

                localStorage.setItem('usuarioLogado', JSON.stringify(usuarioLogado));
                console.log('✅ Dados do usuário salvos:', usuarioLogado);

                showAlert('Login realizado com sucesso! Redirecionando...', 'success');

                // 🎯 REDIRECIONAMENTO CORRETO BASEADO NO PERFIL
                setTimeout(() => {
                    if (usuarioLogado.perfil === 'ADMINISTRADOR') {
                        console.log('👑 Redirecionando ADMINISTRADOR para página ADMIN');
                        window.location.href = '/pagina-inicial-admin.html';
                    } else if (usuarioLogado.perfil === 'GESTOR_ESTOQUE') {
                        console.log('👤 Redirecionando GESTOR para página padrão');
                        window.location.href = '/pagina-inicial.html';
                    } else {
                        // Fallback para perfis desconhecidos
                        console.log('⚠️ Perfil desconhecido, redirecionando para página padrão');
                        window.location.href = '/pagina-inicial.html';
                    }
                }, 1000);
            } else {
                const error = await response.text();
                console.error('Erro no login:', error);
                showAlert(error, 'error');
            }
        } catch (error) {
            console.error("Erro de rede:", error);
            showAlert("Não foi possível conectar ao servidor. Verifique se o backend está rodando.", 'error');
        }
    });

    function showAlert(message, type) {
        alertBox.style.display = 'block';
        alertBox.textContent = message;
        if (type === 'success') {
            alertBox.className = 'alert mb-4 p-4 rounded-lg bg-green-100 text-green-700';
        } else {
            alertBox.className = 'alert mb-4 p-4 rounded-lg bg-red-100 text-red-700';
        }
    }
});