package SmartTourismGuide.app.service.impl;

import SmartTourismGuide.app.dto.external.OpenWeatherResponse;
import SmartTourismGuide.app.dto.response.WeatherDto;
import SmartTourismGuide.app.entity.Place;
import SmartTourismGuide.app.enums.TravelSuitability;
import SmartTourismGuide.app.exceptions.ResourceNotFoundException;
import SmartTourismGuide.app.exceptions.WeatherApiException;
import SmartTourismGuide.app.repository.PlaceRepository;
import SmartTourismGuide.app.service.WeatherService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;

@Slf4j
@Service
@RequiredArgsConstructor
public class WeatherServiceImpl implements WeatherService {

    private final WebClient weatherWebClient;
    private final PlaceRepository placeRepository;

    @Value("${weather.api.key}")
    private String apiKey;

    @Value("${weather.api.base-url}")
    private String baseUrl;

    // By coordinates

    @Override
    @Cacheable(value = "weather", key = "'coords:' + #lat + ':' + #lon", unless = "#result == null")
    public WeatherDto getWeatherByCoordinates(Double lat, Double lon) {
        log.info("Fetching weather for coordinates: lat={}, lon={}", lat, lon);
        validateLatitude(lat);
        validateLongitude(lon);
        return fetchFromOpenWeather(
                String.format("/weather?lat=%s&lon=%s&appid=%s&units=metric", lat, lon, apiKey),
                "Location (" + lat + ", " + lon + ")"
        );
    }

    // By city

    @Override
    @Cacheable(value = "weather", key = "'city:' + #city.toLowerCase()", unless = "#result == null")
    public WeatherDto getWeatherByCity(String city) {
        log.info("Fetching weather for city: {}", city);
        if (city == null || city.trim().isEmpty())
            throw new IllegalArgumentException("City name cannot be empty");

        return fetchFromOpenWeather(
                String.format("/weather?q=%s&appid=%s&units=metric",
                        city.trim().replace(" ", "+"), apiKey),
                city
        );
    }

    // By place

    @Override
    @Transactional(readOnly = true)
    public WeatherDto getWeatherForPlace(Long placeId) {
        log.info("Fetching weather for place ID: {}", placeId);

        Place place = placeRepository.findByIdAndDeletedFalse(placeId)
                .orElseThrow(() -> new ResourceNotFoundException("Place", "id", placeId));

        Double lat = place.getLatitude() != null ? place.getLatitude().doubleValue() : null;
        Double lon = place.getLongitude() != null ? place.getLongitude().doubleValue() : null;

        if (lat == null || lon == null)
            throw new IllegalArgumentException("Place does not have valid coordinates");

        WeatherDto weather = getWeatherByCoordinates(lat, lon);
        weather.setLocation(place.getName());
        return weather;
    }

    // Core fetch — all exceptions handled here so @Cacheable never crashes

    private WeatherDto fetchFromOpenWeather(String url, String locationFallback) {
        try {
            OpenWeatherResponse response = weatherWebClient.get()
                    .uri(url)
                    .retrieve()
                    .onStatus(
                            status -> status.is4xxClientError(),
                            resp -> Mono.error(new WeatherApiException("City not found or invalid API key")))
                    .onStatus(
                            status -> status.is5xxServerError(),
                            resp -> Mono.error(new WeatherApiException("Weather API server error")))
                    .bodyToMono(OpenWeatherResponse.class)
                    .timeout(Duration.ofSeconds(5))
                    .block();

            if (response == null || response.getMain() == null)
                throw new WeatherApiException("Invalid response from weather API");

            return transformToWeatherDto(response);

        } catch (WeatherApiException e) {
            // Known API errors — log and return fallback
            log.warn("Weather API error for [{}]: {}", locationFallback, e.getMessage());
            return getFallbackWeather(locationFallback);
        } catch (Exception e) {
            // Unexpected errors (timeout, network, etc.) — never propagate
            log.error("Unexpected weather fetch error for [{}]: {}", locationFallback, e.getMessage());
            return getFallbackWeather(locationFallback);
        }
    }

    // Transform

    private WeatherDto transformToWeatherDto(OpenWeatherResponse response) {
        String condition = response.getWeather() != null && !response.getWeather().isEmpty()
                ? response.getWeather().get(0).getMain() : "Unknown";

        String description = response.getWeather() != null && !response.getWeather().isEmpty()
                ? response.getWeather().get(0).getDescription() : "No description available";

        Double temperature = response.getMain() != null ? response.getMain().getTemp() : null;
        Double feelsLike   = response.getMain() != null ? response.getMain().getFeelsLike() : null;
        Integer humidity   = response.getMain() != null ? response.getMain().getHumidity() : null;
        Integer pressure   = response.getMain() != null ? response.getMain().getPressure() : null;
        Double windSpeed   = response.getWind() != null ? response.getWind().getSpeed() : null;

        TravelSuitability suitability = calculateTravelSuitability(condition, temperature, windSpeed);

        LocalDateTime timestamp = response.getDt() != null
                ? LocalDateTime.ofInstant(Instant.ofEpochSecond(response.getDt()), ZoneId.systemDefault())
                : LocalDateTime.now();

        return WeatherDto.builder()
                .location(response.getName())
                .latitude(response.getCoord() != null ? response.getCoord().getLat() : null)
                .longitude(response.getCoord() != null ? response.getCoord().getLon() : null)
                .temperature(temperature)
                .feelsLike(feelsLike)
                .condition(condition)
                .description(description)
                .humidity(humidity)
                .windSpeed(windSpeed)
                .pressure(pressure)
                .visibility(response.getVisibility())
                .travelSuitability(suitability)
                .timestamp(timestamp)
                .cached(false)
                .build();
    }

    // Travel suitability

    private TravelSuitability calculateTravelSuitability(String condition, Double temp, Double windSpeed) {
        if (condition == null || temp == null) return TravelSuitability.UNKNOWN;

        String c = condition.toLowerCase();

        if (c.contains("storm") || c.contains("tornado") || c.contains("hurricane"))
            return TravelSuitability.AVOID;

        if (c.contains("thunderstorm") || c.contains("drizzle") || temp < 5 || temp > 40)
            return TravelSuitability.POOR;

        if (windSpeed != null && windSpeed > 15)
            return TravelSuitability.POOR;

        if (c.contains("rain") || c.contains("mist") || c.contains("fog"))
            return TravelSuitability.FAIR;

        if ((c.contains("clear") || c.contains("sun")) && temp >= 15 && temp <= 30)
            return TravelSuitability.EXCELLENT;

        if (temp >= 10 && temp <= 35)
            return TravelSuitability.GOOD;

        return TravelSuitability.FAIR;
    }


    // Fallback
    private WeatherDto getFallbackWeather(String location) {
        log.warn("Returning fallback weather for: {}", location);
        return WeatherDto.builder()
                .location(location)
                .temperature(null)
                .condition("UNAVAILABLE")
                .description("Weather data temporarily unavailable. Please try again later.")
                .travelSuitability(TravelSuitability.UNKNOWN)
                .timestamp(LocalDateTime.now())
                .cached(false)
                .build();
    }

    // Validation

    private void validateLatitude(Double lat) {
        if (lat == null || lat < -90.0 || lat > 90.0)
            throw new IllegalArgumentException("Latitude must be between -90 and 90");
    }

    private void validateLongitude(Double lon) {
        if (lon == null || lon < -180.0 || lon > 180.0)
            throw new IllegalArgumentException("Longitude must be between -180 and 180");
    }
}

