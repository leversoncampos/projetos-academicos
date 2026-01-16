package br.com.trabalho.estoque.estoque_api.service;

import br.com.trabalho.estoque.estoque_api.dto.MovimentacaoDTO;
import br.com.trabalho.estoque.estoque_api.model.Movimentacao;
import br.com.trabalho.estoque.estoque_api.model.TipoMovimentacao;
import br.com.trabalho.estoque.estoque_api.repository.MovimentacaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class HistoricoService {

    private final MovimentacaoRepository movimentacaoRepository;

    public HistoricoService(MovimentacaoRepository movimentacaoRepository) {
        this.movimentacaoRepository = movimentacaoRepository;
    }

    /**
     * Listar todas as movimentações (ordenadas por data DESC)
     */
    public List<MovimentacaoDTO> listarTodasMovimentacoes() {
        return movimentacaoRepository.findAllOrderByDataHoraDesc()
                .stream()
                .map(MovimentacaoDTO::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Buscar movimentações por produto
     */
    public List<MovimentacaoDTO> buscarPorProduto(Long produtoId) {
        return movimentacaoRepository.findByProdutoId(produtoId)
                .stream()
                .map(MovimentacaoDTO::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Buscar movimentações por categoria
     */
    public List<MovimentacaoDTO> buscarPorCategoria(Long categoriaId) {
        return movimentacaoRepository.findByProdutoCategoriaId(categoriaId)
                .stream()
                .map(MovimentacaoDTO::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Buscar movimentações por fornecedor
     */
    public List<MovimentacaoDTO> buscarPorFornecedor(Long fornecedorId) {
        return movimentacaoRepository.findByProdutoFornecedorPadraoId(fornecedorId)
                .stream()
                .map(MovimentacaoDTO::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Buscar movimentações por tipo
     */
    public List<MovimentacaoDTO> buscarPorTipo(String tipo) {
        TipoMovimentacao tipoEnum = TipoMovimentacao.valueOf(tipo.toUpperCase());
        return movimentacaoRepository.findByTipo(tipoEnum)
                .stream()
                .map(MovimentacaoDTO::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Buscar movimentações por usuário
     */
    public List<MovimentacaoDTO> buscarPorUsuario(Long usuarioId) {
        return movimentacaoRepository.findByUsuarioId(usuarioId)
                .stream()
                .map(MovimentacaoDTO::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Buscar movimentações por período
     */
    public List<MovimentacaoDTO> buscarPorPeriodo(LocalDate dataInicio, LocalDate dataFim) {
        LocalDateTime inicio = dataInicio.atStartOfDay();
        LocalDateTime fim = dataFim.atTime(23, 59, 59);

        return movimentacaoRepository.findByDataHoraBetween(inicio, fim)
                .stream()
                .map(MovimentacaoDTO::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Filtrar movimentações com múltiplos critérios
     */
    public List<MovimentacaoDTO> filtrar(
            Long produtoId,
            Long categoriaId,
            Long fornecedorId,
            String tipo,
            Long usuarioId,
            LocalDate dataInicio,
            LocalDate dataFim
    ) {
        List<Movimentacao> movimentacoes = movimentacaoRepository.findAllOrderByDataHoraDesc();

        // Aplicar filtros progressivamente
        if (produtoId != null) {
            movimentacoes = movimentacoes.stream()
                    .filter(m -> m.getProduto().getId().equals(produtoId))
                    .collect(Collectors.toList());
        }

        if (categoriaId != null) {
            movimentacoes = movimentacoes.stream()
                    .filter(m -> m.getProduto().getCategoria().getId().equals(categoriaId))
                    .collect(Collectors.toList());
        }

        if (fornecedorId != null) {
            movimentacoes = movimentacoes.stream()
                    .filter(m -> m.getProduto().getFornecedorPadrao() != null &&
                            m.getProduto().getFornecedorPadrao().getId().equals(fornecedorId))
                    .collect(Collectors.toList());
        }

        if (tipo != null && !tipo.isEmpty()) {
            TipoMovimentacao tipoEnum = TipoMovimentacao.valueOf(tipo.toUpperCase());
            movimentacoes = movimentacoes.stream()
                    .filter(m -> m.getTipo() == tipoEnum)
                    .collect(Collectors.toList());
        }

        if (usuarioId != null) {
            movimentacoes = movimentacoes.stream()
                    .filter(m -> m.getUsuario().getId().equals(usuarioId))
                    .collect(Collectors.toList());
        }

        if (dataInicio != null && dataFim != null) {
            LocalDateTime inicio = dataInicio.atStartOfDay();
            LocalDateTime fim = dataFim.atTime(23, 59, 59);
            movimentacoes = movimentacoes.stream()
                    .filter(m -> !m.getDataHora().isBefore(inicio) && !m.getDataHora().isAfter(fim))
                    .collect(Collectors.toList());
        }

        return movimentacoes.stream()
                .map(MovimentacaoDTO::fromEntity)
                .collect(Collectors.toList());
    }
}