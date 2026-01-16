package br.com.trabalho.estoque.estoque_api.repository;

import br.com.trabalho.estoque.estoque_api.model.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CategoriaRepository extends JpaRepository<Categoria, Long> {
    // Para "Cadastro de Categorias", os métodos padrão (findAll, save) já são suficientes.
}
