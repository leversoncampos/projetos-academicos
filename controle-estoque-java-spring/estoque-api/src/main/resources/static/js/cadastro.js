// cadastro.js - Sistema de Cadastro de Usuários (sem autenticação JWT)

document.addEventListener("DOMContentLoaded", () => {
    const cadastroForm = document.getElementById("cadastroForm");
    const alertBox = document.getElementById("alert");

    cadastroForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        // Pega os dados do formulário
        const nome = document.getElementById("nome").value.trim();
        const login = document.getElementById("login").value.trim();
        const senha = document.getElementById("senha").value;
        const confirmarSenha = document.getElementById("confirmarSenha").value;
        const perfil = document.getElementById("perfil").value; // "ADMINISTRADOR" ou "GESTOR_ESTOQUE"

        // Validações básicas
        if (senha !== confirmarSenha) {
            showAlert("As senhas não coincidem.", 'error');
            return;
        }
        if (!nome || !login || !senha || !perfil) {
            showAlert("Preencha todos os campos.", 'error');
            return;
        }

        const cadastroDTO = { nome, login, senha, confirmarSenha, perfil };

        try {
            const response = await fetch('/api/usuarios/cadastro', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cadastroDTO)
            });

            if (response.status === 201) { // Sucesso
                const result = await response.text();
                showAlert(result + " Redirecionando para a página inicial…", 'success');
                setTimeout(() => {
                    window.location.href = '/pagina-inicial.html';
                }, 1500);
            } else {
                const error = await response.text();
                showAlert(error, 'error');
            }
        } catch (error) {
            showAlert("Não foi possível conectar ao servidor.", 'error');
        }
    });

    // Exibe alertas
    function showAlert(message, type) {
        alertBox.style.display = 'block';
        alertBox.textContent = message;
        alertBox.className = (type === 'success'
            ? 'alert mb-4 p-4 rounded-lg bg-green-100 text-green-700'
            : 'alert mb-4 p-4 rounded-lg bg-red-100 text-red-700');
    }
});
