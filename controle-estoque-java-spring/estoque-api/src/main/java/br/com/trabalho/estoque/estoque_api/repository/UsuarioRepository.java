package br.com.trabalho.estoque.estoque_api.repository;

import br.com.trabalho.estoque.estoque_api.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    // Necessário para "Gerenciar Gestores" (e para login futuro)
    Optional<Usuario> findByLogin(String login);

    boolean existsByLogin(String login);

}
