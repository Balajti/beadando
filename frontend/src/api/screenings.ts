import client from './client';
import type { CreateScreeningPayload, Screening, SeatStatus } from '../types';

export const getScreenings = async (): Promise<Screening[]> => {
  const response = await client.get<Screening[]>('/screenings');
  return response.data;
};

export const getScreeningById = async (id: number): Promise<Screening> => {
  const response = await client.get<Screening>(`/screenings/${id}`);
  return response.data;
};

export const getSeatMap = async (id: number): Promise<SeatStatus[]> => {
  const response = await client.get<SeatStatus[]>(`/screenings/${id}/seats`);
  return response.data;
};

export const createScreening = async (payload: CreateScreeningPayload): Promise<Screening> => {
  const response = await client.post<Screening>('/screenings', {
    movie: { id: payload.movieId },
    screeningTime: payload.screeningTime,
    totalSeats: payload.totalSeats,
  });
  return response.data;
};

export const deleteScreening = async (id: number): Promise<void> => {
  await client.delete(`/screenings/${id}`);
};
