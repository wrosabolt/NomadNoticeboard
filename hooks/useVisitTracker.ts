import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function getSessionId(): string {
  if (typeof window === 'undefined') {
    return generateSessionId();
  }

  let sessionId = localStorage.getItem('nomad_session_id');
  if (!sessionId) {
    sessionId = generateSessionId();
    localStorage.setItem('nomad_session_id', sessionId);
  }
  return sessionId;
}

export function useVisitTracker() {
  const { user, loading: authLoading } = useAuth();
  const [visitCount, setVisitCount] = useState<number>(0);
  const [showWelcome, setShowWelcome] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [hasTracked, setHasTracked] = useState<boolean>(false);

  useEffect(() => {
    if (!authLoading && !hasTracked) {
      trackVisit();
      setHasTracked(true);
    }
  }, [authLoading, hasTracked]);

  async function trackVisit() {
    try {
      setLoading(true);

      if (user) {
        await trackAuthenticatedVisit();
      } else {
        await trackGuestVisit();
      }
    } catch (error) {
      console.error('Error tracking visit:', error);
    } finally {
      setLoading(false);
    }
  }

  async function trackAuthenticatedVisit() {
    const { data: existingVisit, error: fetchError } = await supabase
      .from('user_visits')
      .select('visit_count')
      .eq('user_id', user!.id)
      .maybeSingle();

    if (fetchError) {
      console.error('Error fetching visit:', fetchError);
      return;
    }

    if (existingVisit) {
      const newCount = existingVisit.visit_count + 1;

      await supabase
        .from('user_visits')
        .update({
          visit_count: newCount,
          last_visit_timestamp: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user!.id);

      setVisitCount(newCount);
      setShowWelcome(newCount === 1 || newCount % 10 === 0);
    } else {
      await supabase.from('user_visits').insert({
        user_id: user!.id,
        visit_count: 1,
        session_id: null,
      });

      setVisitCount(1);
      setShowWelcome(true);
    }
  }

  async function trackGuestVisit() {
    if (typeof window === 'undefined') {
      return;
    }

    const sessionId = getSessionId();
    const localCount = parseInt(localStorage.getItem('nomad_visit_count') || '0', 10);

    const newCount = localCount + 1;
    localStorage.setItem('nomad_visit_count', newCount.toString());

    const { data: existingVisit } = await supabase
      .from('user_visits')
      .select('visit_count')
      .eq('session_id', sessionId)
      .maybeSingle();

    if (existingVisit) {
      await supabase
        .from('user_visits')
        .update({
          visit_count: newCount,
          last_visit_timestamp: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('session_id', sessionId);
    } else {
      await supabase.from('user_visits').insert({
        user_id: null,
        session_id: sessionId,
        visit_count: newCount,
      });
    }

    setVisitCount(newCount);
    setShowWelcome(newCount === 1 || newCount % 10 === 0);
  }

  return { visitCount, showWelcome, loading };
}
