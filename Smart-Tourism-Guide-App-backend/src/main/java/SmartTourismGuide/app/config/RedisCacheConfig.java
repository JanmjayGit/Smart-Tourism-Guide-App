package SmartTourismGuide.app.config;

import SmartTourismGuide.app.dto.response.WeatherDto;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.connection.RedisStandaloneConfiguration;
import org.springframework.data.redis.connection.lettuce.LettuceClientConfiguration;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.data.redis.serializer.Jackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import org.springframework.data.redis.serializer.StringRedisSerializer;

import java.time.Duration;

@Slf4j
@Configuration
@EnableCaching
public class RedisCacheConfig {

    @Value("${spring.data.redis.host}")
    private String redisHost;

    @Value("${spring.data.redis.port}")
    private int redisPort;

    @Value("${spring.data.redis.password:}")
    private String redisPassword;

    @Value("${spring.data.redis.ssl.enabled:false}")
    private boolean sslEnabled;

    // Redis connection factory with proper SSL for Redis Cloud
    @Bean
    public RedisConnectionFactory redisConnectionFactory() {
        RedisStandaloneConfiguration serverConfig = new RedisStandaloneConfiguration();
        serverConfig.setHostName(redisHost);
        serverConfig.setPort(redisPort);
        if (redisPassword != null && !redisPassword.isBlank()) {
            serverConfig.setPassword(redisPassword);
        }

        LettuceClientConfiguration.LettuceClientConfigurationBuilder builder =
                LettuceClientConfiguration.builder()
                        .commandTimeout(Duration.ofSeconds(5));

        // Redis Cloud requires SSL — enable it properly
        if (sslEnabled) {
            builder.useSsl().disablePeerVerification(); // Redis Cloud uses self-signed cert
        }

        return new LettuceConnectionFactory(serverConfig, builder.build());
    }

    // Redis cache manager
    @Bean
    @Primary
    public CacheManager cacheManager(RedisConnectionFactory connectionFactory) {
        try {
            // Test connection before building Redis cache manager
            try (var connection = connectionFactory.getConnection()) {
                connection.ping();
            }

            ObjectMapper objectMapper = new ObjectMapper();
            objectMapper.registerModule(new JavaTimeModule());
            // Only weather uses Spring Cache. Catalog entries have their own typed codecs.
            var serializer = new Jackson2JsonRedisSerializer<>(objectMapper, WeatherDto.class);

            RedisCacheConfiguration config = RedisCacheConfiguration.defaultCacheConfig()
                    .prefixCacheNameWith("v2:")
                    .entryTtl(Duration.ofMinutes(30))
                    .serializeKeysWith(
                            RedisSerializationContext.SerializationPair.fromSerializer(
                                    new StringRedisSerializer()))
                    .serializeValuesWith(
                            RedisSerializationContext.SerializationPair.fromSerializer(serializer));

            log.info("Redis connection successful — using Redis cache");
            return RedisCacheManager.builder(connectionFactory)
                    .cacheDefaults(config)
                    .build();

        } catch (Exception e) {
            // Redis unavailable — fall back to in-memory cache so app still works
            log.warn("Redis unavailable ({}), falling back to in-memory cache", e.getMessage());
            return new ConcurrentMapCacheManager("weather");
        }
    }
}
