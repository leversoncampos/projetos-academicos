package br.com.trabalho.estoque.estoque_api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record SaidaRequestDTO(
        @NotBlank String sku,
        @Min(1) int quantidade,
        @NotNull Long idUsuario,
        @NotBlank String justificativa
) {}
