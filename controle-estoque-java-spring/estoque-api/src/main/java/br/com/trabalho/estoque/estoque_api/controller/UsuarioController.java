package br.com.trabalho.estoque.estoque_api.controller;

import br.com.trabalho.estoque.estoque_api.dto.LoginRequestDTO;
import br.com.trabalho.estoque.estoque_api.dto.CadastroRequestDTO;
import br.com.trabalho.estoque.estoque_api.model.Usuario;
import br.com.trabalho.estoque.estoque_api.model.PerfilUsuario;
import br.com.trabalho.estoque.estoque_api.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioController(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * LOGIN - Retorna dados do usuário incluindo perfil
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequestDTO loginRequest) {
        if (usuarioRepository.count() == 0) {
            return ResponseEntity.badRequest().body("Nenhum usuário cadastrado. Cadastre o primeiro usuário.");
        }

        Optional<Usuario> usuario = usuarioRepository.findByLogin(loginRequest.login());
        if (usuario.isEmpty() || !passwordEncoder.matches(loginRequest.senha(), usuario.get().getSenha())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Login ou senha inválidos.");
        }

        Usuario user = usuario.get();
        Map<String, Object> response = new HashMap<>();
        response.put("userId", user.getId());
        response.put("nome", user.getNome());
        response.put("login", user.getLogin());
        response.put("perfil", user.getPerfil().name());
        response.put("mensagem", "Login realizado com sucesso.");

        return ResponseEntity.ok(response);
    }

    /**
     * CADASTRO - Permite criar novos usuários
     */
    @PostMapping("/cadastro")
    public ResponseEntity<?> cadastro(@RequestBody CadastroRequestDTO cadastroRequest) {
        if (!cadastroRequest.senha().equals(cadastroRequest.confirmarSenha())) {
            return ResponseEntity.badRequest().body("As senhas não coincidem.");
        }
        if (usuarioRepository.existsByLogin(cadastroRequest.login())) {
            return ResponseEntity.badRequest().body("Já existe usuário com esse login.");
        }

        PerfilUsuario perfil;
        try {
            perfil = PerfilUsuario.valueOf(cadastroRequest.perfil());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Perfil inválido: " + cadastroRequest.perfil());
        }

        Usuario usuario = new Usuario();
        usuario.setNome(cadastroRequest.nome());
        usuario.setLogin(cadastroRequest.login());
        usuario.setSenha(passwordEncoder.encode(cadastroRequest.senha()));
        usuario.setPerfil(perfil);

        usuarioRepository.save(usuario);
        return ResponseEntity.status(HttpStatus.CREATED).body("Usuário cadastrado com sucesso.");
    }

    /**
     * LISTAR TODOS OS USUÁRIOS - Apenas ADMINISTRADORES
     */
    @GetMapping
    public ResponseEntity<?> listarUsuarios() {
        List<Usuario> usuarios = usuarioRepository.findAll();

        // Retornar dados simplificados (sem senha)
        List<Map<String, Object>> usuariosDTO = usuarios.stream().map(u -> {
            Map<String, Object> dto = new HashMap<>();
            dto.put("id", u.getId());
            dto.put("nome", u.getNome());
            dto.put("login", u.getLogin());
            dto.put("perfil", u.getPerfil().name());
            return dto;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(usuariosDTO);
    }

    /**
     * BUSCAR USUÁRIO POR ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> buscarUsuario(@PathVariable Long id) {
        Optional<Usuario> usuario = usuarioRepository.findById(id);

        if (usuario.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuário não encontrado.");
        }

        Usuario u = usuario.get();
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", u.getId());
        dto.put("nome", u.getNome());
        dto.put("login", u.getLogin());
        dto.put("perfil", u.getPerfil().name());

        return ResponseEntity.ok(dto);
    }

    /**
     * ATUALIZAR USUÁRIO
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> atualizarUsuario(@PathVariable Long id, @RequestBody Map<String, String> dados) {
        Optional<Usuario> usuarioOpt = usuarioRepository.findById(id);

        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuário não encontrado.");
        }

        Usuario usuario = usuarioOpt.get();

        // Atualizar nome se fornecido
        if (dados.containsKey("nome") && !dados.get("nome").isBlank()) {
            usuario.setNome(dados.get("nome"));
        }

        // Atualizar login se fornecido e não duplicado
        if (dados.containsKey("login") && !dados.get("login").isBlank()) {
            String novoLogin = dados.get("login");
            if (!novoLogin.equals(usuario.getLogin()) && usuarioRepository.existsByLogin(novoLogin)) {
                return ResponseEntity.badRequest().body("Este login já está em uso.");
            }
            usuario.setLogin(novoLogin);
        }

        // Atualizar perfil se fornecido
        if (dados.containsKey("perfil")) {
            try {
                PerfilUsuario novoPerfil = PerfilUsuario.valueOf(dados.get("perfil"));
                usuario.setPerfil(novoPerfil);
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body("Perfil inválido.");
            }
        }

        // Atualizar senha se fornecida
        if (dados.containsKey("senha") && !dados.get("senha").isBlank()) {
            usuario.setSenha(passwordEncoder.encode(dados.get("senha")));
        }

        usuarioRepository.save(usuario);
        return ResponseEntity.ok("Usuário atualizado com sucesso.");
    }

    /**
     * EXCLUIR USUÁRIO
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> excluirUsuario(@PathVariable Long id) {
        Optional<Usuario> usuario = usuarioRepository.findById(id);

        if (usuario.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuário não encontrado.");
        }

        usuarioRepository.delete(usuario.get());
        return ResponseEntity.ok("Usuário excluído com sucesso.");
    }
}