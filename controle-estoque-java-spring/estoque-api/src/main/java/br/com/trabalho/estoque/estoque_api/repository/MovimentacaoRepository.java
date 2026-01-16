package br.com.trabalho.estoque.estoque_api.repository;

import br.com.trabalho.estoque.estoque_api.model.Movimentacao;
import br.com.trabalho.estoque.estoque_api.model.TipoMovimentacao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MovimentacaoRepository extends JpaRepository<Movimentacao, Long> {

    /**
     * Contar movimentações de um produto específico
     * Usado para verificar se produto pode ser excluído
     */
    @Query("SELECT COUNT(m) FROM Movimentacao m WHERE m.produto.id = :produtoId")
    long countByProdutoId(@Param("produtoId") Long produtoId);

    /**
     * Buscar movimentações por produto (ordenadas por data DESC)
     */
    @Query("SELECT m FROM Movimentacao m WHERE m.produto.id = :produtoId ORDER BY m.dataHora DESC")
    List<Movimentacao> findByProdutoId(@Param("produtoId") Long produtoId);

    /**
     * Buscar todas as movimentações ordenadas por data DESC
     */
    @Query("SELECT m FROM Movimentacao m ORDER BY m.dataHora DESC")
    List<Movimentacao> findAllOrderByDataHoraDesc();

    /**
     * Buscar movimentações por categoria
     */
    @Query("SELECT m FROM Movimentacao m WHERE m.produto.categoria.id = :categoriaId ORDER BY m.dataHora DESC")
    List<Movimentacao> findByProdutoCategoriaId(@Param("categoriaId") Long categoriaId);

    /**
     * Buscar movimentações por fornecedor
     */
    @Query("SELECT m FROM Movimentacao m WHERE m.produto.fornecedorPadrao.id = :fornecedorId ORDER BY m.dataHora DESC")
    List<Movimentacao> findByProdutoFornecedorPadraoId(@Param("fornecedorId") Long fornecedorId);

    /**
     * Buscar movimentações por tipo
     */
    @Query("SELECT m FROM Movimentacao m WHERE m.tipo = :tipo ORDER BY m.dataHora DESC")
    List<Movimentacao> findByTipo(@Param("tipo") TipoMovimentacao tipo);

    /**
     * Buscar movimentações por usuário
     */
    @Query("SELECT m FROM Movimentacao m WHERE m.usuario.id = :usuarioId ORDER BY m.dataHora DESC")
    List<Movimentacao> findByUsuarioId(@Param("usuarioId") Long usuarioId);

    /**
     * Buscar movimentações por período
     */
    @Query("SELECT m FROM Movimentacao m WHERE m.dataHora BETWEEN :dataInicio AND :dataFim ORDER BY m.dataHora DESC")
    List<Movimentacao> findByDataHoraBetween(
            @Param("dataInicio") LocalDateTime dataInicio,
            @Param("dataFim") LocalDateTime dataFim
    );
}