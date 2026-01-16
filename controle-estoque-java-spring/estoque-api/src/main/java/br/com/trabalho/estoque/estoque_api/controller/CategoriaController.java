// CategoriaController.java
package br.com.trabalho.estoque.estoque_api.controller;

import br.com.trabalho.estoque.estoque_api.model.Categoria;
import br.com.trabalho.estoque.estoque_api.repository.CategoriaRepository;
import br.com.trabalho.estoque.estoque_api.service.CadastroService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categorias")
public class CategoriaController {

    private final CadastroService cadastroService;
    private final CategoriaRepository categoriaRepository;

    public CategoriaController(CadastroService cadastroService, CategoriaRepository categoriaRepository) {
        this.cadastroService = cadastroService;
        this.categoriaRepository = categoriaRepository;
    }

    @PostMapping
    public ResponseEntity<Categoria> criarCategoria(@Valid @RequestBody Categoria categoria) {
        Categoria categoriaSalva = cadastroService.salvarCategoria(categoria);
        return ResponseEntity.status(HttpStatus.CREATED).body(categoriaSalva);
    }

    @GetMapping
    public ResponseEntity<List<Categoria>> listarCategorias() {
        List<Categoria> categorias = categoriaRepository.findAll();
        return ResponseEntity.ok(categorias);
    }
}
