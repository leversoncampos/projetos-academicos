package br.com.trabalho.estoque.estoque_api.service;

import br.com.trabalho.estoque.estoque_api.model.Movimentacao;
import br.com.trabalho.estoque.estoque_api.model.Produto;
import br.com.trabalho.estoque.estoque_api.model.TipoMovimentacao;
import br.com.trabalho.estoque.estoque_api.model.Usuario;
import br.com.trabalho.estoque.estoque_api.repository.MovimentacaoRepository;
import br.com.trabalho.estoque.estoque_api.repository.ProdutoRepository;
import br.com.trabalho.estoque.estoque_api.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class EstoqueService {

    private final ProdutoRepository produtoRepository;
    private final UsuarioRepository usuarioRepository;
    private final MovimentacaoRepository movimentacaoRepository;

    public EstoqueService(ProdutoRepository produtoRepository, UsuarioRepository usuarioRepository, MovimentacaoRepository movimentacaoRepository) {
        this.produtoRepository = produtoRepository;
        this.usuarioRepository = usuarioRepository;
        this.movimentacaoRepository = movimentacaoRepository;
    }

    @Transactional
    public void registrarEntrada(String sku, int quantidade, Long idUsuario, String justificativa) {
        Produto produto = produtoRepository.findBySku(sku)
                .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado com SKU: " + sku));
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado com ID: " + idUsuario));

        produto.adicionarEstoque(quantidade);

        Movimentacao movimentacao = new Movimentacao();
        movimentacao.setProduto(produto);
        movimentacao.setUsuario(usuario);
        movimentacao.setTipo(TipoMovimentacao.ENTRADA);
        movimentacao.setQuantidade(quantidade);
        movimentacao.setDataHora(LocalDateTime.now());
        movimentacao.setJustificativa(justificativa);

        movimentacaoRepository.save(movimentacao);
        produtoRepository.save(produto);
    }

    @Transactional
    public void registrarSaida(String sku, int quantidade, Long idUsuario, String justificativa) {
        Produto produto = produtoRepository.findBySku(sku)
                .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado com SKU: " + sku));
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado com ID: " + idUsuario));

        // VALIDAÇÃO MELHORADA: Verificar estoque suficiente ANTES de tentar remover
        if (produto.getQuantidadeAtual() < quantidade) {
            throw new IllegalStateException(
                    String.format(
                            "Estoque insuficiente! Disponível: %d unidades. Tentativa de saída: %d unidades. " +
                                    "Por favor, reduza a quantidade ou verifique o estoque atual do produto '%s'.",
                            produto.getQuantidadeAtual(),
                            quantidade,
                            produto.getNome()
                    )
            );
        }

        produto.removerEstoque(quantidade);

        Movimentacao movimentacao = new Movimentacao();
        movimentacao.setProduto(produto);
        movimentacao.setUsuario(usuario);
        movimentacao.setTipo(TipoMovimentacao.SAIDA);
        movimentacao.setQuantidade(quantidade);
        movimentacao.setDataHora(LocalDateTime.now());
        movimentacao.setJustificativa(justificativa);

        movimentacaoRepository.save(movimentacao);
        produtoRepository.save(produto);
    }

    @Transactional
    public void realizarAjuste(String sku, int novaQuantidade, Long idUsuario, String justificativa) {
        Produto produto = produtoRepository.findBySku(sku)
                .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado com SKU: " + sku));
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado com ID: " + idUsuario));

        produto.ajustarEstoque(novaQuantidade);

        Movimentacao movimentacao = new Movimentacao();
        movimentacao.setProduto(produto);
        movimentacao.setUsuario(usuario);
        movimentacao.setTipo(TipoMovimentacao.AJUSTE_INVENTARIO);
        movimentacao.setQuantidade(novaQuantidade);
        movimentacao.setDataHora(LocalDateTime.now());
        movimentacao.setJustificativa(justificativa);

        movimentacaoRepository.save(movimentacao);
        produtoRepository.save(produto);
    }
}