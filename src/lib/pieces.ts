import { supabase } from "@/integrations/supabase/client";

export interface Piece { id: number; title: string; artist: string }

/** Matches public.piece_key in the database, so "fur elise" finds "Für Elise". */
export const pieceKey = (value: string) =>
  value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export const searchPieces = async (search: string): Promise<Piece[]> => {
  let query = supabase.from("pieces").select("id, title, artist").order("id").limit(20);
  for (const word of pieceKey(search).split(" ").filter(Boolean)) query = query.like("search_text", `%${word}%`);
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const getPiece = async (id: number): Promise<Piece | null> => {
  const { data, error } = await supabase.from("pieces").select("id, title, artist").eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
};

/** Adds a song, or returns the existing one with the same title and artist. */
export const addPiece = async (title: string, artist: string): Promise<Piece> => {
  const { data: id, error } = await supabase.rpc("add_piece", { p_title: title, p_artist: artist });
  if (error) throw error;
  const piece = id ? await getPiece(id) : null;
  if (!piece) throw new Error("The song wasn't added.");
  return piece;
};
