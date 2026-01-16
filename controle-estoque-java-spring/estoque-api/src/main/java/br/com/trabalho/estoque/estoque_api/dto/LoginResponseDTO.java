package br.com.trabalho.estoque.estoque_api.dto;

public record LoginResponseDTO(
        String token,
        Long userId,
        String nome,
        String login,
        String perfil,
        String mensagem
) {
}