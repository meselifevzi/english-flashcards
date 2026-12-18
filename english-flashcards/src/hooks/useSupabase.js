import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../config/supabase';
import { fallbackCards } from '../data/fallbackCards';

// Module-level guard to prevent duplicate visitor tracking in React StrictMode
let visitorTracked = false;

export const useSupabase = () => {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFallback, setIsFallback] = useState(false);

  const updateVisitorCount = useCallback(async () => {
    if (visitorTracked) return;
    visitorTracked = true;

    try {
      const { error: rpcError } = await supabase.rpc('increment_daily_visitor');

      if (rpcError) {
        visitorTracked = false;
        console.error('Visitor count update error:', rpcError.message || rpcError);
      }
    } catch (err) {
      visitorTracked = false;
      console.error('Visitor count unexpected error:', err?.message || err);
    }
  }, []);

  const fetchCards = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('word_cards')
        .select('*')
        .order('card_number', { ascending: true });

      if (fetchError) {
        throw fetchError;
      }

      setCards(data || []);
      setIsFallback(false);
      updateVisitorCount();
    } catch (err) {
      const message = err?.message || 'Veritabanına bağlanılamadı';
      console.error('Fetch cards error:', message);
      setError(message);
      setCards(fallbackCards);
      setIsFallback(true);
    } finally {
      setLoading(false);
    }
  }, [updateVisitorCount]);

  const addCard = useCallback(async (cardData) => {
    try {
      const { data, error: insertError } = await supabase
        .from('word_cards')
        .insert([cardData])
        .select();

      if (insertError) throw insertError;
      if (data && data[0]) {
        setCards((prev) => [...prev, data[0]]);
        return data[0];
      }
      return null;
    } catch (err) {
      setError(err?.message || 'Kart eklenirken hata oluştu');
      return null;
    }
  }, []);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  return { cards, loading, error, isFallback, fetchCards, addCard, updateVisitorCount };
};
