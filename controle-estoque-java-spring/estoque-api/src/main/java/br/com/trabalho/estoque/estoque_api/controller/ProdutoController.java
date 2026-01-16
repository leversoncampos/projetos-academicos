package br.com.trabalho.estoque.estoque_api.controller;

import br.com.trabalho.estoque.estoque_api.model.Produto;
import br.com.trabalho.estoque.estoque_api.service.CadastroService;
import br.com.trabalho.estoque.estoque_api.service.ConsultaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/produtos")
public class ProdutoController {

    private final CadastroService cadastroService;
    private final ConsultaService consultaService;

    public ProdutoController(CadastroService cadastroService, ConsultaService consultaService) {
        this.cadastroService = cadastroService;
        this.consultaService = consultaService;
    }

    @PostMapping
    public ResponseEntity<Produto> criarProduto(@Valid @RequestBody Produto produto) {
        Produto produtoSalvo = cadastroService.salvarProduto(produto);
        return ResponseEntity.status(HttpStatus.CREATED).body(produtoSalvo);
    }

    @GetMapping
    public ResponseEntity<List<Produto>> listarProdutos() {
        List<Produto> produtos = consultaService.listarTodosProdutos();
        return ResponseEntity.ok(produtos);
    }

    @GetMapping("/{sku}")
    public ResponseEntity<Produto> buscarProdutoPorSku(@PathVariable String sku) {
        Produto produto = consultaService.consultarProdutoPorSku(sku);
        return ResponseEntity.ok(produto);
    }

    @GetMapping("/alertas")
    public ResponseEntity<List<Produto>> buscarAlertasEstoqueBaixo() {
        List<Produto> produtos = consultaService.verificarAlertasEstoqueBaixo();
        return ResponseEntity.ok(produtos);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Produto> atualizarProduto(
            @PathVariable Long id,
            @Valid @RequestBody Produto produtoAtualizado) {

        Produto produto = cadastroService.atualizarProduto(id, produtoAtualizado);
        return ResponseEntity.ok(produto);
    }

    /**
     * EXCLUSÃO DE PRODUTO COM TRATAMENTO COMPLETO DE ERROS
     *
     * Retorna:
     * - 204 (No Content): Produto excluído com sucesso
     * - 409 (Conflict): Produto possui movimentações e não pode ser excluído
     * - 404 (Not Found): Produto não encontrado
     * - 500 (Internal Server Error): Erro inesperado
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> excluirProduto(@PathVariable Long id) {
        try {
            cadastroService.excluirProduto(id);

            // SUCESSO - Produto excluído
            return ResponseEntity.noContent().build();

        } catch (IllegalStateException e) {
            // ERRO: Produto possui movimentações
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("erro", "PRODUTO_COM_MOVIMENTACOES");
            errorResponse.put("mensagem", e.getMessage());
            errorResponse.put("podeExcluir", false);

            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(errorResponse);

        } catch (IllegalArgumentException e) {
            // ERRO: Produto não encontrado
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("erro", "PRODUTO_NAO_ENCONTRADO");
            errorResponse.put("mensagem", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(errorResponse);

        } catch (Exception e) {
            // ERRO GENÉRICO
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("erro", "ERRO_INTERNO");
            errorResponse.put("mensagem", "Erro ao excluir produto: " + e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(errorResponse);
        }
    }
}