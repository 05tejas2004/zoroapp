


import { useState, useCallback, useRef } from 'react';

// --- Global (Singleton) Audio Resources ---
// This ensures that only one sound can be played at a time across the entire application.
let audioContext: AudioContext | null = null;
let currentSource: AudioBufferSourceNode | null = null;


const getAudioContext = (): AudioContext => {
  if (!audioContext || audioContext.state === 'closed') {
    audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
  }
  return audioContext;
};


async function decodePcmAudioData(
  data: Uint8Array,
  ctx: AudioContext,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length; // Mono audio
  const buffer = ctx.createBuffer(1, frameCount, 24000); // 1 channel, 24kHz sample rate

  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  return buffer;
}


export const useAudioPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // Use a ref to attach the component's state setter to the global source node.
  // This allows the correct component's `isPlaying` state to be updated on 'ended'.
  const onEndCallbackRef = useRef<(() => void) | undefined>(undefined);
  onEndCallbackRef.current = () => setIsPlaying(false);

  const stopAudio = useCallback(() => {
    if (currentSource) {
      // The stop method of AudioBufferSourceNode can be incorrectly typed as requiring an argument in some environments. Passing 0 stops the audio immediately.
      currentSource.stop(0);
      // The `onended` event will fire, which will call the callback attached 
      // by the component that started the audio, correctly updating its state.
    }
  }, []);

  const playAudio = useCallback(async (audioData: Uint8Array) => {
    if (isLoading) return;

    // Stop any currently playing audio from any component instance.
    if (currentSource) {
      // Pass 0 to the stop method to satisfy stricter TypeScript definitions that may require an argument.
      currentSource.stop(0);
    }

    setIsLoading(true);
    try {
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      
      const audioBuffer = await decodePcmAudioData(audioData, ctx);
      const source = ctx.createBufferSource();
      currentSource = source; // Assign to the single global source.
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      
      // Attach the onended callback from this specific hook instance.
      source.onended = () => {
        if (onEndCallbackRef.current) {
          onEndCallbackRef.current();
        }
        // Clean up the global source if it's this one that just ended.
        if (currentSource === source) {
          currentSource = null;
        }
      };
      
      source.start();
      setIsPlaying(true);
    } catch (error) {
      console.error("Error playing audio:", error);
      alert("Could not play audio.");
      setIsPlaying(false);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  return { playAudio, stopAudio, isPlaying, isLoading };
};
