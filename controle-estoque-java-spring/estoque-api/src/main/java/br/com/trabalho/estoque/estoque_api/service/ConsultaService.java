// ConsultaService.java
package br.com.trabalho.estoque.estoque_api.service;

import br.com.trabalho.estoque.estoque_api.model.Produto;
import br.com.trabalho.estoque.estoque_api.repository.ProdutoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ConsultaService {
    private final ProdutoRepository produtoRepository;

    public ConsultaService(ProdutoRepository produtoRepository) {
        this.produtoRepository = produtoRepository;
    }

    public Produto consultarProdutoPorSku(String sku) {
        return produtoRepository.findBySku(sku)
                .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado com SKU: " + sku));
    }

    public List<Produto> listarTodosProdutos() {
        return produtoRepository.findAll();
    }

    public List<Produto> verificarAlertasEstoqueBaixo() {
        return produtoRepository.findByQuantidadeAtualLessThanEqual(10); // Parametrizável conforme contexto de negócio
    }
}
