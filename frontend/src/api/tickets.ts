import client from './client';
import type { CreateTicketPayload, Ticket } from '../types';

export const getTickets = async (): Promise<Ticket[]> => {
  const response = await client.get<Ticket[]>('/tickets');
  return response.data;
};

export const createTicket = async (payload: CreateTicketPayload): Promise<Ticket> => {
  const response = await client.post<Ticket>('/tickets', {
    screening: { id: payload.screeningId },
    seatNumber: payload.seatNumber,
    price: payload.price,
  });
  return response.data;
};

export const deleteTicket = async (id: number): Promise<void> => {
  await client.delete(`/tickets/${id}`);
};
