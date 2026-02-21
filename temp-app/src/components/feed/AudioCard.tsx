'use client';

import { Heart, Layers } from 'lucide-react';
import { motion } from 'framer-motion';
import { AudioPlayer } from './AudioPlayer';
import type { Audio } from '@/types';
import { useAudioPlayer } from '@/hooks/use-audio-player';
import { useAuthStore } from '@/stores/auth-store';
import { cn, getGradient } from '@/lib/utils';
import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';

interface AudioCardProps {
  audio: Audio;
  isVisible: boolean;
}

export function AudioCard({ audio, isVisible }: AudioCardProps) {
  const { currentAudioId, playAudio, pause } = useAudioPlayer();
  const { token } = useAuthStore();
  const [isFavorite, setIsFavorite] = useState(false);
  const isCurrentAudio = currentAudioId === audio.id;

  useEffect(() => {
    if (isVisible && !isCurrentAudio) {
      playAudio(audio.id, audio.audio_url);
    } else if (!isVisible && isCurrentAudio) {
      pause();
    }
  }, [isVisible, audio.id, audio.audio_url, isCurrentAudio, playAudio, pause]);

  const toggleFavorite = useCallback(async () => {
    if (!token) return;
    const newState = !isFavorite;
    setIsFavorite(newState);
    try {
      await fetch('/api/favorites', {
        method: newState ? 'POST' : 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ audio_id: audio.id }),
      });
    } catch {
      setIsFavorite(!newState);
    }
  }, [token, isFavorite, audio.id]);

  const coverUrl = audio.cover_url || audio.pack?.cover_url || null;
  const gradient = getGradient(audio.id);

  return (
    <div className="h-[100dvh] w-full relative flex flex-col justify-end snap-start">
      <div className={cn('absolute inset-0 bg-gradient-to-b', gradient)}>
        {coverUrl && (
          <img src={coverUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30 blur-sm" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60" />
      </div>

      <div className="relative z-10 px-6 pb-32">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-52 h-52 mx-auto mb-8 rounded-2xl overflow-hidden ring-1 ring-white/10"
          style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.3), 0 0 20px rgba(200,150,62,0.15)' }}
        >
          {coverUrl ? (
            <img src={coverUrl} alt={audio.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-white/10">
              <Layers size={48} className="text-white/40" />
            </div>
          )}
        </motion.div>

        <div className="text-center mb-6">
          <h2 className="text-xl font-serif text-white mb-1">{audio.title}</h2>
          {audio.description && (
            <p className="text-sm text-white/60 line-clamp-2">{audio.description}</p>
          )}
          {audio.pack && (
            <Link
              href={`/packs/${audio.pack_id}`}
              className="inline-flex items-center gap-1.5 mt-3 text-xs badge-utah rounded-full px-3 py-1 !text-primary-200 !bg-white/10 !border-white/15"
            >
              <Layers size={12} />
              {audio.pack.title}
            </Link>
          )}
        </div>

        {isCurrentAudio && <AudioPlayer />}
      </div>

      <div className="absolute right-4 bottom-44 z-20 flex flex-col items-center gap-5">
        <motion.button
          onClick={toggleFavorite}
          className="flex flex-col items-center gap-1"
          whileTap={{ scale: 0.8 }}
        >
          <Heart
            size={28}
            className={isFavorite ? 'text-utah-red fill-utah-red' : 'text-white/70'}
            style={isFavorite ? { filter: 'drop-shadow(0 0 6px rgba(184,69,58,0.5))' } : undefined}
          />
          <span className="text-[10px] text-white/50">Guardar</span>
        </motion.button>
        {audio.pack_id && (
          <Link href={`/packs/${audio.pack_id}`} className="flex flex-col items-center gap-1 active:scale-90 transition-transform">
            <Layers size={28} className="text-white/70" />
            <span className="text-[10px] text-white/50">Pack</span>
          </Link>
        )}
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-primary/5 to-transparent pointer-events-none z-0" />
    </div>
  );
}
