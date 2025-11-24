// import { Audio } from 'expo-av';
// import * as Haptics from 'expo-haptics';
// import { useEffect, useRef } from 'react';
// export function useSound({ enabled = true }: { enabled: boolean }) {
//   const soundRef = useRef<Audio.Sound | null>(null);
//   const currentSourceRef = useRef<number | null>(null);
//   const isPlayingRef = useRef(false);
//   const isMountedRef = useRef(false);

//   const play = async (source: number) => {
//     if (!enabled || !isMountedRef.current) {
//       return;
//     }
//     // If the same source is already playing, don't restart it
//     if (
//       soundRef.current &&
//       currentSourceRef.current === source &&
//       isPlayingRef.current
//     ) {
//       return;
//     }

//     if (soundRef.current) {
//       await soundRef.current.stopAsync();
//       await soundRef.current.unloadAsync();
//       soundRef.current = null;
//     }

//     const { sound } = await Audio.Sound.createAsync(source);
//     soundRef.current = sound;
//     currentSourceRef.current = source;
//     Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
//     isPlayingRef.current = true;
//     await sound.playAsync();

//     // Reset when playback finishes
//     sound.setOnPlaybackStatusUpdate((status) => {
//       if (status.isLoaded && status.didJustFinish) {
//         isPlayingRef.current = false;
//         currentSourceRef.current = null;
//       }
//     });
//   };

//   const stop = async () => {
//     if (soundRef.current) {
//       await soundRef.current.stopAsync();
//       isPlayingRef.current = false;
//       currentSourceRef.current = null;
//     }
//   };

//   const unload = async () => {
//     if (soundRef.current) {
//       await soundRef.current.unloadAsync();
//       soundRef.current = null;
//       isPlayingRef.current = false;
//       currentSourceRef.current = null;
//     }
//   };

//   useEffect(() => {
//     isMountedRef.current = true;
//     return () => {
//       isMountedRef.current = false;
//       setTimeout(() => {
//         unload();
//       }, 1000);
//     };
//   }, []);

//   return { play, stop, unload };
// }
