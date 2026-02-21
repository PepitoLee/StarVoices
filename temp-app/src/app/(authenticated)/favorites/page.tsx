'use client';

import { useState, useEffect, useCallback } from 'react';
import { Heart, Play, Pause, Clock } from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';
import { useAudioPlayer } from '@/hooks/use-audio-player';
import { formatDuration } from '@/lib/utils';
import type { Favorite } from '@/types';

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuthStore();
  const { currentAudioId, isPlaying, playAudio, togglePlayPause } = useAudioPlayer();

  const fetchFavorites = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/favorites', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setFavorites(data.favorites || []);
      }
    } catch (err) {
      console.error('Error fetching favorites:', err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  return (
    <div className="pt-4 pb-4">
      <div className="px-4 mb-2">
        <h1 className="text-2xl font-serif text-soft-black">Guardados</h1>
        <p className="text-sm text-soft-black/40 mt-1">Tus audios favoritos</p>
      </div>
      <div className="mx-4 utah-divider mb-6" />

      {loading ? (
        <div className="px-4 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton-premium h-16 w-full" />
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <div className="text-center py-16 px-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: 'linear-gradient(135deg, rgba(200,150,62,0.1), rgba(184,69,58,0.1))' }}
          >
            <Heart size={28} className="text-utah-red/40" />
          </div>
          <h3 className="font-serif text-soft-black text-lg mb-1">Tu coleccion esta vacia</h3>
          <p className="text-sm text-soft-black/40">
            Toca el corazon en cualquier audio para guardarlo aqui
          </p>
        </div>
      ) : (
        <div className="px-4 space-y-2">
          {favorites.map((fav) => {
            const audio = fav.audio;
            if (!audio) return null;
            const isCurrent = currentAudioId === audio.id;
            return (
              <button
                key={fav.id}
                onClick={() => {
                  if (isCurrent) {
                    togglePlayPause();
                  } else {
                    playAudio(audio.id, audio.audio_url);
                  }
                }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left ${
                  isCurrent
                    ? 'glass-card border-primary/20 shadow-md'
                    : 'bg-white/60 border border-transparent hover:bg-white/80'
                }`}
              >
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden ${
                  isCurrent ? '' : ''
                }`}
                style={isCurrent && !audio.cover_url ? {
                  background: 'linear-gradient(135deg, #C8963E, #B8453A)',
                } : !audio.cover_url ? { backgroundColor: 'rgba(200,150,62,0.08)' } : undefined}
                >
                  {audio.cover_url ? (
                    <img src={audio.cover_url} alt="" className="w-full h-full object-cover" />
                  ) : isCurrent && isPlaying ? (
                    <Pause size={18} className="text-white" fill="currentColor" />
                  ) : (
                    <Play size={18} className={isCurrent ? 'text-white ml-0.5' : 'text-primary/60 ml-0.5'} fill="currentColor" />
                  )}
                </div>
                <div className="flex-1 min-w-0 relative z-10">
                  <p className={`text-sm font-medium truncate ${isCurrent ? 'text-primary' : 'text-soft-black'}`}>
                    {audio.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Clock size={12} className="text-soft-black/30" />
                    <span className="text-xs text-soft-black/30">
                      {formatDuration(audio.duration_seconds)}
                    </span>
                    {audio.pack && (
                      <>
                        <span className="text-soft-black/20">·</span>
                        <span className="text-xs text-soft-black/30 truncate">{(audio.pack as any).title}</span>
                      </>
                    )}
                  </div>
                </div>
                <Heart size={18} className="text-utah-red fill-utah-red flex-shrink-0" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
