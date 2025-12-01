package com.beadando.Ticketing.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.beadando.Ticketing.exception.ResourceNotFoundException;
import com.beadando.Ticketing.model.Movie;
import com.beadando.Ticketing.repository.MovieRepository;

@Service
public class MovieService {

    private final MovieRepository movieRepository;

    public MovieService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    public List<Movie> getAllMovies() {
        return movieRepository.findAll();
    }

    public Movie getMovieById(Long id) {
        return movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie %d not found".formatted(id)));
    }

    public Movie createMovie(Movie movie) {
        return movieRepository.save(movie);
    }

    public Movie updateMovie(Long id, Movie updatedMovie) {
        Movie movie = getMovieById(id);
        movie.setTitle(updatedMovie.getTitle());
        movie.setGenre(updatedMovie.getGenre());
        movie.setDurationMinutes(updatedMovie.getDurationMinutes());
        movie.setReleaseDate(updatedMovie.getReleaseDate());
        return movieRepository.save(movie);
    }

    public void deleteMovie(Long id) {
        if (!movieRepository.existsById(id)) {
            throw new ResourceNotFoundException("Movie %d not found".formatted(id));
        }
        movieRepository.deleteById(id);
    }
}
