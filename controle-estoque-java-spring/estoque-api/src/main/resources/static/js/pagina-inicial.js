// js/pagina-inicial.js - Página inicial SEM autenticação

document.addEventListener("DOMContentLoaded", () => {
    // Exibe nome, login, perfil etc. (opcional, decorativo)
    if (typeof auth !== "undefined" && typeof auth.displayUserInfo === "function") {
        auth.displayUserInfo();
    }

    // Buscar e mostrar produtos
    fetch('/api/produtos')
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Erro ao buscar produtos');
        })
        .then(produtos => {
            const lista = document.getElementById('produtos-lista');
            if (lista) {
                lista.innerHTML = '';
                produtos.forEach(produto => {
                    const li = document.createElement('li');
                    li.textContent = `${produto.nome} — Estoque: ${produto.estoque}`;
                    lista.appendChild(li);
                });
            }
        })
        .catch(error => {
            console.error('Erro na API de produtos:', error);
        });
});
