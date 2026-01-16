package br.com.trabalho.estoque.estoque_api.repository;

import br.com.trabalho.estoque.estoque_api.model.Produto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    Optional<Produto> findBySku(String sku);

    // CORREÇÃO: Query personalizada para comparar duas colunas da mesma tabela
    // Seleciona produtos onde a quantidade atual é menor ou igual ao estoque mínimo definido para aquele produto
    @Query("SELECT p FROM Produto p WHERE p.quantidadeAtual <= p.estoqueMinimo")
    List<Produto> findProdutosComEstoqueBaixo();

    List<Produto> findByQuantidadeAtualLessThanEqual(int i);
}