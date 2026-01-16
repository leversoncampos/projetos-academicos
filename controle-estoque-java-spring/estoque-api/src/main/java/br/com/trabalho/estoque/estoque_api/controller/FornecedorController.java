// FornecedorController.java
package br.com.trabalho.estoque.estoque_api.controller;

import br.com.trabalho.estoque.estoque_api.model.Fornecedor;
import br.com.trabalho.estoque.estoque_api.repository.FornecedorRepository;
import br.com.trabalho.estoque.estoque_api.service.CadastroService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/fornecedores")
public class FornecedorController  {

    private final CadastroService cadastroService;
    private final FornecedorRepository fornecedorRepository;

    public FornecedorController(CadastroService cadastroService, FornecedorRepository fornecedorRepository) {
        this.cadastroService = cadastroService;
        this.fornecedorRepository = fornecedorRepository;
    }

    @PostMapping
    public ResponseEntity<Fornecedor> criarFornecedor(@Valid @RequestBody Fornecedor fornecedor) {
        Fornecedor fornecedorSalvo = cadastroService.salvarFornecedor(fornecedor);
        return ResponseEntity.status(HttpStatus.CREATED).body(fornecedorSalvo);
    }

    @GetMapping
    public ResponseEntity<List<Fornecedor>> listarFornecedores() {
        List<Fornecedor> fornecedores = fornecedorRepository.findAll();
        return ResponseEntity.ok(fornecedores);
    }
}