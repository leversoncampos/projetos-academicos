package br.com.trabalho.estoque.estoque_api.controller;

import br.com.trabalho.estoque.estoque_api.dto.MovimentacaoDTO;
import br.com.trabalho.estoque.estoque_api.service.HistoricoService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/historico")
public class HistoricoController {

    private final HistoricoService historicoService;

    public HistoricoController(HistoricoService historicoService) {
        this.historicoService = historicoService;
    }

    /**
     * Buscar todas as movimentações
     * GET /api/historico
     */
    @GetMapping
    public ResponseEntity<List<MovimentacaoDTO>> listarTodasMovimentacoes() {
        List<MovimentacaoDTO> movimentacoes = historicoService.listarTodasMovimentacoes();
        return ResponseEntity.ok(movimentacoes);
    }

    /**
     * Buscar movimentações por produto
     * GET /api/historico/produto/{produtoId}
     */
    @GetMapping("/produto/{produtoId}")
    public ResponseEntity<List<MovimentacaoDTO>> buscarPorProduto(@PathVariable Long produtoId) {
        List<MovimentacaoDTO> movimentacoes = historicoService.buscarPorProduto(produtoId);
        return ResponseEntity.ok(movimentacoes);
    }

    /**
     * Buscar movimentações por categoria
     * GET /api/historico/categoria/{categoriaId}
     */
    @GetMapping("/categoria/{categoriaId}")
    public ResponseEntity<List<MovimentacaoDTO>> buscarPorCategoria(@PathVariable Long categoriaId) {
        List<MovimentacaoDTO> movimentacoes = historicoService.buscarPorCategoria(categoriaId);
        return ResponseEntity.ok(movimentacoes);
    }

    /**
     * Buscar movimentações por fornecedor
     * GET /api/historico/fornecedor/{fornecedorId}
     */
    @GetMapping("/fornecedor/{fornecedorId}")
    public ResponseEntity<List<MovimentacaoDTO>> buscarPorFornecedor(@PathVariable Long fornecedorId) {
        List<MovimentacaoDTO> movimentacoes = historicoService.buscarPorFornecedor(fornecedorId);
        return ResponseEntity.ok(movimentacoes);
    }

    /**
     * Buscar movimentações por tipo
     * GET /api/historico/tipo/{tipo}
     * Tipos válidos: ENTRADA, SAIDA, AJUSTE_INVENTARIO
     */
    @GetMapping("/tipo/{tipo}")
    public ResponseEntity<List<MovimentacaoDTO>> buscarPorTipo(@PathVariable String tipo) {
        List<MovimentacaoDTO> movimentacoes = historicoService.buscarPorTipo(tipo);
        return ResponseEntity.ok(movimentacoes);
    }

    /**
     * Buscar movimentações por usuário
     * GET /api/historico/usuario/{usuarioId}
     */
    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<MovimentacaoDTO>> buscarPorUsuario(@PathVariable Long usuarioId) {
        List<MovimentacaoDTO> movimentacoes = historicoService.buscarPorUsuario(usuarioId);
        return ResponseEntity.ok(movimentacoes);
    }

    /**
     * Buscar movimentações por período
     * GET /api/historico/periodo?dataInicio=2024-01-01&dataFim=2024-01-31
     */
    @GetMapping("/periodo")
    public ResponseEntity<List<MovimentacaoDTO>> buscarPorPeriodo(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim
    ) {
        List<MovimentacaoDTO> movimentacoes = historicoService.buscarPorPeriodo(dataInicio, dataFim);
        return ResponseEntity.ok(movimentacoes);
    }

    /**
     * Filtrar movimentações com múltiplos critérios
     * GET /api/historico/filtrar?produtoId=1&categoriaId=2&tipo=ENTRADA
     */
    @GetMapping("/filtrar")
    public ResponseEntity<List<MovimentacaoDTO>> filtrarMovimentacoes(
            @RequestParam(required = false) Long produtoId,
            @RequestParam(required = false) Long categoriaId,
            @RequestParam(required = false) Long fornecedorId,
            @RequestParam(required = false) String tipo,
            @RequestParam(required = false) Long usuarioId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim
    ) {
        List<MovimentacaoDTO> movimentacoes = historicoService.filtrar(
                produtoId, categoriaId, fornecedorId, tipo, usuarioId, dataInicio, dataFim
        );
        return ResponseEntity.ok(movimentacoes);
    }
}