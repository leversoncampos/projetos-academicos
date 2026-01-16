package br.com.trabalho.estoque.estoque_api.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Component
public class JwtUtil {

    // Chave secreta para assinar o token
    private static final String SECRET_KEY = "EstoqueSys2024ChaveSecretaSuperSeguraParaJWT12345";
    private static final long EXPIRATION_TIME = 1000 * 60 * 60 * 10; // 10 horas

    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(SECRET_KEY.getBytes());
    }

    // Extrair username (login) do token
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    // Extrair data de expiração
    public Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    // Extrair claim específico de forma genérica
    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    // Extrair todas as claims (dados do payload)
    private Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    // Verificar se o token expirou
    private Boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    // Gerar token com dados do usuário
    public String generateToken(String username, Long userId, String perfil) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", userId);
        claims.put("perfil", perfil);
        return createToken(claims, username);
    }

    // Criação interna do token
    private String createToken(Map<String, Object> claims, String subject) {
        return Jwts.builder()
                .setClaims(claims)
                .setSubject(subject)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    // Validar token
    public Boolean validateToken(String token, String username) {
        try {
            final String extractedUsername = extractUsername(token);
            return (extractedUsername.equals(username) && !isTokenExpired(token));
        } catch (Exception e) {
            return false;
        }
    }

    // --- CORREÇÃO CRÍTICA AQUI ---
    // Extrair userId do token de forma segura contra erros de Cast
    public Long extractUserId(String token) {
        Claims claims = extractAllClaims(token);

        // O JJWT pode interpretar números como Integer.
        // Se tentarmos ler direto como Long.class, ocorre ClassCastException.
        // A solução é ler como Number e converter manualmente.
        Number userId = claims.get("userId", Number.class);

        if (userId == null) {
            return null;
        }

        return userId.longValue();
    }

    // Extrair perfil do token
    public String extractPerfil(String token) {
        Claims claims = extractAllClaims(token);
        return claims.get("perfil", String.class);
    }
}