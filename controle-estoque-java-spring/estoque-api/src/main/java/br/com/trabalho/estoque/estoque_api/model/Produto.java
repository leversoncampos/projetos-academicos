package br.com.trabalho.estoque.estoque_api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.util.List;

@Entity
@Table(name = "produtos")
public class Produto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String sku;

    @Column(nullable = false)
    private String nome;

    private String descricao;

    @Column(nullable = false)
    private BigDecimal precoCusto;

    @Column(nullable = false)
    private BigDecimal precoVenda;

    @Column(nullable = false)
    private int quantidadeAtual;

    @Column(nullable = false)
    private int estoqueMinimo;

    // --- Relacionamentos ---

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "categoria_id", nullable = false)
    private Categoria categoria;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fornecedor_id")
    private Fornecedor fornecedorPadrao;

    // CORREÇÃO: Remover cascade para evitar exclusão automática de movimentações
    @OneToMany(mappedBy = "produto", fetch = FetchType.LAZY)
    @JsonIgnore
    private List<Movimentacao> movimentacoes;

    public Produto() {
    }

    // --- Getters e Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }

    public BigDecimal getPrecoCusto() { return precoCusto; }
    public void setPrecoCusto(BigDecimal precoCusto) { this.precoCusto = precoCusto; }

    public BigDecimal getPrecoVenda() { return precoVenda; }
    public void setPrecoVenda(BigDecimal precoVenda) { this.precoVenda = precoVenda; }

    public int getQuantidadeAtual() { return quantidadeAtual; }
    public void setQuantidadeAtual(int quantidadeAtual) { this.quantidadeAtual = quantidadeAtual; }

    public int getEstoqueMinimo() { return estoqueMinimo; }
    public void setEstoqueMinimo(int estoqueMinimo) { this.estoqueMinimo = estoqueMinimo; }

    public Categoria getCategoria() { return categoria; }
    public void setCategoria(Categoria categoria) { this.categoria = categoria; }

    public Fornecedor getFornecedorPadrao() { return fornecedorPadrao; }
    public void setFornecedorPadrao(Fornecedor fornecedorPadrao) { this.fornecedorPadrao = fornecedorPadrao; }

    public List<Movimentacao> getMovimentacoes() { return movimentacoes; }
    public void setMovimentacoes(List<Movimentacao> movimentacoes) { this.movimentacoes = movimentacoes; }

    // --- Métodos de Negócio ---

    public void adicionarEstoque(int quantidade) {
        if (quantidade < 0) throw new IllegalArgumentException("A quantidade de entrada não pode ser negativa.");
        this.quantidadeAtual += quantidade;
    }

    public void removerEstoque(int quantidade) {
        if (quantidade < 0) throw new IllegalArgumentException("A quantidade de saída não pode ser negativa.");
        if (this.quantidadeAtual < quantidade) throw new IllegalStateException("Estoque insuficiente. Atual: " + this.quantidadeAtual);
        this.quantidadeAtual -= quantidade;
    }

    public void ajustarEstoque(int novaQuantidade) {
        if (novaQuantidade < 0) throw new IllegalArgumentException("O estoque ajustado não pode ser negativo.");
        this.quantidadeAtual = novaQuantidade;
    }
}