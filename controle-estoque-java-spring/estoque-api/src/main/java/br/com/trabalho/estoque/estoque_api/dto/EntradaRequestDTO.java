package br.com.trabalho.estoque.estoque_api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

// Um DTO (Data Transfer Object) para encapsular os dados de uma requisição de entrada de estoque.
public record EntradaRequestDTO(
        @NotBlank String sku,
        @Min(1) int quantidade,
        @NotNull Long idUsuario,
        @NotBlank String justificativa
) {}