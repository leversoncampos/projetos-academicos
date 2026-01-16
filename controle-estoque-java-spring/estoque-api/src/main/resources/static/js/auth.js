// auth.js - Gerenciamento Simples (sem autenticação JWT)

class AuthManager {
    constructor() {
        this.USER_KEY = 'estoque_user';
    }

    // Salvar dados do usuário (apenas se quiser exibir nome/infos na interface)
    saveUser(userData) {
        localStorage.setItem(this.USER_KEY, JSON.stringify(userData));
        console.log('Dados de usuário salvos:', userData.nome);
    }

    // Obter dados do usuário
    getUser() {
        const userData = localStorage.getItem(this.USER_KEY);
        return userData ? JSON.parse(userData) : null;
    }

    // Exibir dados do usuário na interface (apenas decorativo)
    displayUserInfo() {
        const user = this.getUser();
        if (!user) {
            console.warn('Nenhum usuário salvo');
            return;
        }
        document.querySelectorAll('[data-user-nome]')
            .forEach(el => el.textContent = user.nome);
        document.querySelectorAll('[data-user-login]')
            .forEach(el => el.textContent = user.login);
        document.querySelectorAll('[data-user-perfil]')
            .forEach(el => {
                const perfilFormatado = user.perfil === 'ADMINISTRADOR' ? 'Administrador' : 'Gestor de Estoque';
                el.textContent = perfilFormatado;
            });
        document.querySelectorAll('[data-user-inicial]')
            .forEach(el => {
                const inicial = user.nome ? user.nome.charAt(0).toUpperCase() : '-';
                el.textContent = inicial;
            });
    }

    // Métodos decorativos (opcionais)
    getUserId() {
        const user = this.getUser();
        return user ? user.userId : null;
    }
    getUserPerfil() {
        const user = this.getUser();
        return user ? user.perfil : null;
    }
    isAdmin() {
        return this.getUserPerfil() === 'ADMINISTRADOR';
    }
}

// Instância global
const auth = new AuthManager();
window.auth = auth;
console.log('AuthManager inicializado (modo aberto)');