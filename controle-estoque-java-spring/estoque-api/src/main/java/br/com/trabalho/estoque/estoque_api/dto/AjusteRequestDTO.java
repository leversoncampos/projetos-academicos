package br.com.trabalho.estoque.estoque_api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AjusteRequestDTO(
        @NotBlank String sku,
        @Min(0) int novaQuantidade,
        @NotNull Long idUsuario,
        @NotBlank String justificativa
) {

}
