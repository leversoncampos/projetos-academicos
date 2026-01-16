package br.com.trabalho.estoque.estoque_api.service;

import br.com.trabalho.estoque.estoque_api.model.Categoria;
import br.com.trabalho.estoque.estoque_api.model.Fornecedor;
import br.com.trabalho.estoque.estoque_api.model.Produto;
import br.com.trabalho.estoque.estoque_api.repository.CategoriaRepository;
import br.com.trabalho.estoque.estoque_api.repository.FornecedorRepository;
import br.com.trabalho.estoque.estoque_api.repository.ProdutoRepository;
import br.com.trabalho.estoque.estoque_api.repository.MovimentacaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CadastroService {

    private final ProdutoRepository produtoRepository;
    private final CategoriaRepository categoriaRepository;
    private final FornecedorRepository fornecedorRepository;
    private final MovimentacaoRepository movimentacaoRepository;

    public CadastroService(
            ProdutoRepository produtoRepository,
            CategoriaRepository categoriaRepository,
            FornecedorRepository fornecedorRepository,
            MovimentacaoRepository movimentacaoRepository) {
        this.produtoRepository = produtoRepository;
        this.categoriaRepository = categoriaRepository;
        this.fornecedorRepository = fornecedorRepository;
        this.movimentacaoRepository = movimentacaoRepository;
    }

    @Transactional
    public Produto salvarProduto(Produto produto) {
        produtoRepository.findBySku(produto.getSku()).ifPresent(p -> {
            throw new IllegalArgumentException("Produto com SKU já existente: " + produto.getSku());
        });
        return produtoRepository.save(produto);
    }

    @Transactional
    public Categoria salvarCategoria(Categoria categoria) {
        categoriaRepository.findAll().stream()
                .filter(c -> c.getNome().equalsIgnoreCase(categoria.getNome()))
                .findAny()
                .ifPresent(c -> {
                    throw new IllegalArgumentException("Categoria com nome já existente: " + categoria.getNome());
                });
        return categoriaRepository.save(categoria);
    }

    @Transactional
    public Fornecedor salvarFornecedor(Fornecedor fornecedor) {
        fornecedorRepository.findAll().stream()
                .filter(f -> f.getCnpj().equalsIgnoreCase(fornecedor.getCnpj()))
                .findAny()
                .ifPresent(f -> {
                    throw new IllegalArgumentException("Fornecedor com CNPJ já existente: " + fornecedor.getCnpj());
                });
        return fornecedorRepository.save(fornecedor);
    }

    @Transactional
    public Produto atualizarProduto(Long id, Produto produtoAtualizado) {
        Produto produtoExistente = produtoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado com ID: " + id));

        // Verificar se o SKU está sendo alterado e se já existe outro produto com esse SKU
        if (!produtoExistente.getSku().equals(produtoAtualizado.getSku())) {
            produtoRepository.findBySku(produtoAtualizado.getSku()).ifPresent(p -> {
                if (!p.getId().equals(id)) {
                    throw new IllegalArgumentException("Já existe outro produto com o SKU: " + produtoAtualizado.getSku());
                }
            });
        }

        // Atualizar campos
        produtoExistente.setNome(produtoAtualizado.getNome());
        produtoExistente.setSku(produtoAtualizado.getSku());
        produtoExistente.setDescricao(produtoAtualizado.getDescricao());
        produtoExistente.setPrecoCusto(produtoAtualizado.getPrecoCusto());
        produtoExistente.setPrecoVenda(produtoAtualizado.getPrecoVenda());
        produtoExistente.setEstoqueMinimo(produtoAtualizado.getEstoqueMinimo());

        // Atualizar categoria se foi alterada
        if (produtoAtualizado.getCategoria() != null && produtoAtualizado.getCategoria().getId() != null) {
            Categoria categoria = categoriaRepository.findById(produtoAtualizado.getCategoria().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Categoria não encontrada"));
            produtoExistente.setCategoria(categoria);
        }

        // Atualizar fornecedor se foi alterado
        if (produtoAtualizado.getFornecedorPadrao() != null && produtoAtualizado.getFornecedorPadrao().getId() != null) {
            Fornecedor fornecedor = fornecedorRepository.findById(produtoAtualizado.getFornecedorPadrao().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Fornecedor não encontrado"));
            produtoExistente.setFornecedorPadrao(fornecedor);
        } else {
            produtoExistente.setFornecedorPadrao(null);
        }

        return produtoRepository.save(produtoExistente);
    }

    @Transactional
    public void excluirProduto(Long id) {
        // 1. Verificar se o produto existe
        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Produto não encontrado com ID: " + id
                ));

        // 2. Verificar se há movimentações registradas
        long countMovimentacoes = movimentacaoRepository.countByProdutoId(id);

        if (countMovimentacoes > 0) {
            // NÃO PODE EXCLUIR - Tem movimentações
            throw new IllegalStateException(
                    "O produto '" + produto.getNome() +
                            "' possui " + countMovimentacoes +
                            " movimentação(ões) registrada(s) e não pode ser excluído. " +
                            "Produtos com histórico de movimentações devem ser mantidos para rastreabilidade do estoque."
            );
        }

        // 3. PODE EXCLUIR - Não tem movimentações
        produtoRepository.delete(produto);
    }
}