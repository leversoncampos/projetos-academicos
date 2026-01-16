package br.com.trabalho.estoque.estoque_api.repository;

import br.com.trabalho.estoque.estoque_api.model.Fornecedor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FornecedorRepository extends JpaRepository<Fornecedor, Long> {
    // Para "Cadastro de Fornecedores", os métodos padrão (findAll, save) já são suficientes.
}
