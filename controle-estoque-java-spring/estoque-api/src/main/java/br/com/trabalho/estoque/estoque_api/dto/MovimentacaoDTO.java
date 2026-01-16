package br.com.trabalho.estoque.estoque_api.dto;

import br.com.trabalho.estoque.estoque_api.model.Movimentacao;
import br.com.trabalho.estoque.estoque_api.model.TipoMovimentacao;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * DTO para retornar dados completos de movimentações
 * Inclui informações de produto, categoria, fornecedor e usuário
 */
public record MovimentacaoDTO(
        // Dados da movimentação
        Long id,
        LocalDateTime dataHora,
        String dataHoraFormatada,
        TipoMovimentacao tipo,
        String tipoFormatado,
        int quantidade,
        String justificativa,

        // Dados do produto
        Long produtoId,
        String produtoNome,
        String produtoSku,
        int estoqueAtualProduto,

        // Dados da categoria
        Long categoriaId,
        String categoriaNome,

        // Dados do fornecedor (pode ser null)
        Long fornecedorId,
        String fornecedorRazaoSocial,

        // Dados do usuário que fez a movimentação
        Long usuarioId,
        String usuarioNome,
        String usuarioPerfil
) {

    /**
     * Converte uma entidade Movimentacao em DTO
     */
    public static MovimentacaoDTO fromEntity(Movimentacao mov) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
        String dataHoraFormatada = mov.getDataHora().format(formatter);

        String tipoFormatado = switch (mov.getTipo()) {
            case ENTRADA -> "Entrada";
            case SAIDA -> "Saída";
            case AJUSTE_INVENTARIO -> "Ajuste de Inventário";
        };

        return new MovimentacaoDTO(
                mov.getId(),
                mov.getDataHora(),
                dataHoraFormatada,
                mov.getTipo(),
                tipoFormatado,
                mov.getQuantidade(),
                mov.getJustificativa(),

                mov.getProduto().getId(),
                mov.getProduto().getNome(),
                mov.getProduto().getSku(),
                mov.getProduto().getQuantidadeAtual(),

                mov.getProduto().getCategoria().getId(),
                mov.getProduto().getCategoria().getNome(),

                mov.getProduto().getFornecedorPadrao() != null ?
                        mov.getProduto().getFornecedorPadrao().getId() : null,
                mov.getProduto().getFornecedorPadrao() != null ?
                        mov.getProduto().getFornecedorPadrao().getRazaoSocial() : "Sem Fornecedor",

                mov.getUsuario().getId(),
                mov.getUsuario().getNome(),
                mov.getUsuario().getPerfil().name()
        );
    }
}