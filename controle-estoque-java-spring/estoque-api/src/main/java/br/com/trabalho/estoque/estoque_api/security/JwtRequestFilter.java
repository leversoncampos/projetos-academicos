package br.com.trabalho.estoque.estoque_api.security;

import br.com.trabalho.estoque.estoque_api.model.Usuario;
import br.com.trabalho.estoque.estoque_api.repository.UsuarioRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.Optional;

@Component
public class JwtRequestFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UsuarioRepository usuarioRepository;

    public JwtRequestFilter(JwtUtil jwtUtil, UsuarioRepository usuarioRepository) {
        this.jwtUtil = jwtUtil;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        // Pular filtro para rotas públicas
        String path = request.getRequestURI();
        if (shouldNotFilter(path)) {
            chain.doFilter(request, response);
            return;
        }

        final String authorizationHeader = request.getHeader("Authorization");

        String username = null;
        String jwt = null;

        // Extrair token do header "Authorization: Bearer <token>"
        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            jwt = authorizationHeader.substring(7);
            try {
                username = jwtUtil.extractUsername(jwt);
            } catch (Exception e) {
                logger.warn("Erro ao extrair username do token: " + e.getMessage());
            }
        }

        // Validar token e autenticar usuário
        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            Optional<Usuario> usuarioOpt = usuarioRepository.findByLogin(username);

            if (usuarioOpt.isPresent() && jwtUtil.validateToken(jwt, username)) {
                Usuario usuario = usuarioOpt.get();

                // Criar autenticação com perfil do usuário
                UsernamePasswordAuthenticationToken authenticationToken =
                        new UsernamePasswordAuthenticationToken(
                                usuario,
                                null,
                                Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + usuario.getPerfil().name()))
                        );

                authenticationToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authenticationToken);

                logger.info("Usuário autenticado: " + username);
            }
        }

        chain.doFilter(request, response);
    }

    // Não aplicar filtro JWT para rotas públicas
    private boolean shouldNotFilter(String path) {
        return path.startsWith("/api/usuarios/login") ||
                path.startsWith("/api/usuarios/cadastro") ||
                path.equals("/") ||
                path.equals("/index.html") ||
                path.equals("/login.html") ||
                path.equals("/cadastro.html") ||
                path.equals("/pagina-inicial.html") ||
                path.startsWith("/js/") ||
                path.startsWith("/css/") ||
                path.startsWith("/images/") ||
                path.startsWith("/fonts/") ||
                path.startsWith("/assets/");
    }
}