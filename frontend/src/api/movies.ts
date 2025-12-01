import client from './client';
import type { CreateMoviePayload, Movie } from '../types';

export const getMovies = async (): Promise<Movie[]> => {
  const response = await client.get<Movie[]>('/movies');
  return response.data;
};

export const getMovieById = async (id: number): Promise<Movie> => {
  const response = await client.get<Movie>(`/movies/${id}`);
  return response.data;
};

export const createMovie = async (payload: CreateMoviePayload): Promise<Movie> => {
  const response = await client.post<Movie>('/movies', payload);
  return response.data;
};

export const deleteMovie = async (id: number): Promise<void> => {
  await client.delete(`/movies/${id}`);
};
