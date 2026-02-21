'use client';

import { useCallback } from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { motion } from 'framer-motion';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatDuration } from '@/lib/utils';
import { useAudioPlayer } from '@/hooks/use-audio-player';

export function AudioPlayer() {
  const { isPlaying, progress, duration, currentTime, togglePlayPause, seek } = useAudioPlayer();

  const handleSeekBack = useCallback(() => {
    seek(Math.max(0, currentTime - 15));
  }, [seek, currentTime]);

  const handleSeekForward = useCallback(() => {
    seek(Math.min(duration, currentTime + 15));
  }, [seek, currentTime, duration]);

  const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    seek(percentage * duration);
  }, [seek, duration]);

  return (
    <div className="w-full px-6">
      <div className="cursor-pointer mb-2" onClick={handleProgressClick}>
        <ProgressBar
          progress={progress}
          className="h-[3px] bg-white/20"
          barClassName="bg-gradient-to-r from-primary to-[#efc584] progress-glow"
        />
      </div>
      <div className="flex justify-between text-xs mb-4">
        <span className="text-primary-300/70">{formatDuration(Math.floor(currentTime))}</span>
        <span className="text-white/40">{formatDuration(Math.floor(duration))}</span>
      </div>
      <div className="flex items-center justify-center gap-8">
        <motion.button
          onClick={handleSeekBack}
          className="text-white/70 hover:text-white transition-colors"
          whileTap={{ scale: 0.85 }}
        >
          <SkipBack size={32} fill="currentColor" />
        </motion.button>
        <motion.button
          onClick={togglePlayPause}
          className="w-[72px] h-[72px] rounded-full flex items-center justify-center shadow-lg"
          style={{
            background: 'linear-gradient(135deg, #C8963E, #B8453A)',
            boxShadow: '0 4px 20px rgba(200, 150, 62, 0.4), 0 2px 8px rgba(184, 69, 58, 0.3)',
          }}
          whileTap={{ scale: 0.9 }}
        >
          {isPlaying ? (
            <Pause size={28} className="text-white" fill="currentColor" />
          ) : (
            <Play size={28} className="text-white ml-1" fill="currentColor" />
          )}
        </motion.button>
        <motion.button
          onClick={handleSeekForward}
          className="text-white/70 hover:text-white transition-colors"
          whileTap={{ scale: 0.85 }}
        >
          <SkipForward size={32} fill="currentColor" />
        </motion.button>
      </div>
    </div>
  );
}
