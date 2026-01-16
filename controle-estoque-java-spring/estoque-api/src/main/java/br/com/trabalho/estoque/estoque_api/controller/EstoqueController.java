// EstoqueController.java
package br.com.trabalho.estoque.estoque_api.controller;

import br.com.trabalho.estoque.estoque_api.dto.AjusteRequestDTO;
import br.com.trabalho.estoque.estoque_api.dto.EntradaRequestDTO;
import br.com.trabalho.estoque.estoque_api.dto.SaidaRequestDTO;
import br.com.trabalho.estoque.estoque_api.service.EstoqueService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/estoque")
public class EstoqueController {

    private final EstoqueService estoqueService;
    public EstoqueController(EstoqueService estoqueService) {
        this.estoqueService = estoqueService;
    }

    @PostMapping("/entradas")
    public ResponseEntity<Void> registrarEntrada(@Valid @RequestBody EntradaRequestDTO dto) {
        estoqueService.registrarEntrada(
                dto.sku(),
                dto.quantidade(),
                dto.idUsuario(),
                dto.justificativa()
        );
        return ResponseEntity.ok().build();
    }

    @PostMapping("/saidas")
    public ResponseEntity<Void> registrarSaida(@Valid @RequestBody SaidaRequestDTO dto) {
        estoqueService.registrarSaida(
                dto.sku(),
                dto.quantidade(),
                dto.idUsuario(),
                dto.justificativa()
        );
        return ResponseEntity.ok().build();
    }

    @PostMapping("/ajustes")
    public ResponseEntity<Void> realizarAjuste(@Valid @RequestBody AjusteRequestDTO dto) {
        estoqueService.realizarAjuste(
                dto.sku(),
                dto.novaQuantidade(),
                dto.idUsuario(),
                dto.justificativa()
        );
        return ResponseEntity.ok().build();
    }
}
