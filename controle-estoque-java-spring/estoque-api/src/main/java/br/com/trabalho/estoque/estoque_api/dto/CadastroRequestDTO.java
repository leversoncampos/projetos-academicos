package br.com.trabalho.estoque.estoque_api.dto;

public record CadastroRequestDTO(
        String nome,
        String login,
        String senha,
        String confirmarSenha,
        String perfil // Pode ser "ADMINISTRADOR" ou "GERENTE_ESTOQUE"
) {
}
