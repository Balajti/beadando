export interface Movie {
  id: number;
  title: string;
  genre: string;
  durationMinutes: number;
  releaseDate: string;
}

export interface Screening {
  id: number;
  movie: Movie;
  screeningTime: string;
  availableSeats: number;
  totalSeats?: number;
  ticketPrice?: number;
}

export interface SeatStatus {
  seatLabel: string;
  seatRow: string;
  seatNumber: number;
  reserved: boolean;
}

export interface Ticket {
  id: number;
  screening: Screening;
  seatNumber: string;
  price: number;
}

export interface CreateMoviePayload {
  title: string;
  genre: string;
  durationMinutes: number;
  releaseDate: string;
}

export interface CreateScreeningPayload {
  movieId: number;
  screeningTime: string;
  totalSeats: number;
}

export interface CreateTicketPayload {
  screeningId: number;
  seatNumber: string;
  price: number;
}
