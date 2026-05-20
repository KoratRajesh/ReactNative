import { DeleteIcon, PauseIcon, PlayIcon, StyledText } from '@components';
import SpeakerIcon from '@components/oasis/Icon/Speaker/SpeakerIcon';
import { colors } from '@foundation';
import { Audio } from 'expo-av';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  Pressable,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import styles from './styles';

const BAR_PHASES = [0, 0.8, 1.6, 2.4, 3.2, 0.4, 1.2, 2.0, 2.8, 0.6, 1.4, 2.2];
const MIN_BAR_H = 4;
const MAX_BAR_H = 22;

// ─── Animated waveform bar ────────────────────────────────────────────────────

const AnimatedBar = ({ phase, isPaused }: { phase: number; isPaused: boolean }) => {
  const barHeight = useSharedValue(MIN_BAR_H + (MAX_BAR_H - MIN_BAR_H) * 0.5);

  useEffect(() => {
    const halfRange = (MAX_BAR_H - MIN_BAR_H) / 2;
    const mid = MIN_BAR_H + halfRange;
    const peak = Math.min(MAX_BAR_H, mid + halfRange * Math.abs(Math.sin(phase)));
    const trough = Math.max(MIN_BAR_H, mid - halfRange * Math.abs(Math.cos(phase)));
    const upDuration = 300 + Math.abs(Math.sin(phase * 1.3)) * 200;
    const downDuration = 300 + Math.abs(Math.cos(phase * 0.9)) * 200;

    if (!isPaused) {
      barHeight.value = withRepeat(
        withSequence(
          withTiming(peak, { duration: upDuration }),
          withTiming(trough, { duration: downDuration })
        ),
        -1
      );
    }
  }, [isPaused, barHeight, phase]);

  const animStyle = useAnimatedStyle(() => ({ height: barHeight.value }));
  return <Animated.View style={[styles.waveBar, animStyle]} />;
};

// ─── Icons ────────────────────────────────────────────────────────────────────

const SendArrowIcon = () => (
  <Svg fill="none" height={20} viewBox="0 0 20 20" width={20}>
    <Path
      d="M18.476 9.131 2.48 1.636C1.737 1.29 0.924 1.968 1.14 2.76l1.71 6.396a.5.5 0 0 0 .385.364l5.5 1.077a.15.15 0 0 1 0 .294l-5.5 1.077a.5.5 0 0 0-.386.364l-1.71 6.396c-.216.793.598 1.47 1.34 1.125l16-7.5a.938.938 0 0 0 0-1.722z"
      fill={colors.common.white}
    />
  </Svg>
);

// ─── AWS upload stub ──────────────────────────────────────────────────────────

async function uploadAudioToAWS(uri: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', {
    uri,
    type: 'audio/m4a',
    name: `voice-${Date.now()}.m4a`,
  } as unknown as Blob);

  // TODO: replace with real presigned-URL flow
  // const { uploadUrl, publicUrl } = await api.getAudioUploadUrl();
  // await fetch(uploadUrl, { method: 'PUT', body: formData });
  // return publicUrl;

  await new Promise((res) => setTimeout(res, 600));
  return `https://schmooze-audio.s3.amazonaws.com/voice-messages/${Date.now()}.m4a`;
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface VoiceMessageBarProps {
  onDelete: () => void;
  onSendSuccess?: (url: string) => void;
}

type Status = 'idle' | 'recording' | 'paused' | 'previewing' | 'preview_paused' | 'uploading';

// ─── Component ────────────────────────────────────────────────────────────────

const VoiceMessageBar = ({ onDelete, onSendSuccess }: VoiceMessageBarProps) => {
  const [status, setStatus] = useState<Status>('idle');
  const [elapsed, setElapsed] = useState(0);

  const recordingRef = useRef<Audio.Recording | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const previewUriRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isRecording = status === 'recording';
  const isPaused = status === 'paused';
  const isPreviewing = status === 'previewing';
  const isPreviewPaused = status === 'preview_paused';
  const isUploading = status === 'uploading';
  const inPreviewMode = isPreviewing || isPreviewPaused;

  // ── Timer ──────────────────────────────────────────────────────────────────

  const startTimer = useCallback(() => {
    timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
  }, []);

  const pauseTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // ── Permission ─────────────────────────────────────────────────────────────

  const requestPermission = useCallback(async (): Promise<boolean> => {
    const { status: existing, canAskAgain } = await Audio.getPermissionsAsync();
    if (existing === 'granted') return true;
    if (canAskAgain) {
      const { status: requested } = await Audio.requestPermissionsAsync();
      return requested === 'granted';
    }
    Alert.alert(
      'Microphone access required',
      'Enable microphone access in Settings to send voice messages.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Settings',
          onPress: () =>
            Platform.OS === 'ios' ? Linking.openURL('app-settings:') : Linking.openSettings(),
        },
      ]
    );
    return false;
  }, []);

  // ── Start recording on mount ───────────────────────────────────────────────

  useEffect(() => {
    let mounted = true;

    const begin = async () => {
      const granted = await requestPermission();
      if (!granted || !mounted) return;

      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      if (!mounted) {
        await recording.stopAndUnloadAsync();
        return;
      }

      recordingRef.current = recording;
      setStatus('recording');
      startTimer();
    };

    begin().catch(console.error);

    return () => {
      mounted = false;
      pauseTimer();
      recordingRef.current?.stopAndUnloadAsync().catch(() => {});
      soundRef.current?.unloadAsync().catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Pause / Resume recording ───────────────────────────────────────────────

  const handlePauseResume = useCallback(async () => {
    const rec = recordingRef.current;
    if (!rec || isUploading || inPreviewMode) return;

    if (isRecording) {
      await rec.pauseAsync();
      pauseTimer();
      setStatus('paused');
    } else if (isPaused) {
      await rec.startAsync();
      startTimer();
      setStatus('recording');
    }
  }, [isRecording, isPaused, isUploading, inPreviewMode, pauseTimer, startTimer]);

  // ── Test: stop recording → play back ──────────────────────────────────────

  const handleTest = useCallback(async () => {
    const rec = recordingRef.current;
    if (!rec || isUploading || inPreviewMode) return;

    pauseTimer();

    // Stop recording to get the URI
    await rec.stopAndUnloadAsync();
    recordingRef.current = null;
    const uri = rec.getURI();

    if (!uri) {
      console.error('No audio URI available for preview');
      return;
    }

    previewUriRef.current = uri;

    // Switch audio mode to playback
    await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true });

    const { sound } = await Audio.Sound.createAsync(
      { uri },
      { shouldPlay: true }
    );

    soundRef.current = sound;
    setStatus('previewing');
    setElapsed(0);

    sound.setOnPlaybackStatusUpdate((playbackStatus) => {
      if (!playbackStatus.isLoaded) return;
      if (playbackStatus.didJustFinish) {
        setStatus('preview_paused');
      }
    });
  }, [isUploading, inPreviewMode, pauseTimer]);

  // ── Pause / Resume playback ────────────────────────────────────────────────

  const handlePlaybackPauseResume = useCallback(async () => {
    const sound = soundRef.current;
    if (!sound) return;

    if (isPreviewing) {
      await sound.pauseAsync();
      setStatus('preview_paused');
    } else if (isPreviewPaused) {
      await sound.playAsync();
      setStatus('previewing');
    }
  }, [isPreviewing, isPreviewPaused]);

  // ── Delete ─────────────────────────────────────────────────────────────────

  const handleDelete = useCallback(async () => {
    pauseTimer();
    await recordingRef.current?.stopAndUnloadAsync().catch(() => {});
    recordingRef.current = null;
    await soundRef.current?.unloadAsync().catch(() => {});
    soundRef.current = null;
    previewUriRef.current = null;
    onDelete();
  }, [pauseTimer, onDelete]);

  // ── Send ───────────────────────────────────────────────────────────────────

  const handleSend = useCallback(async () => {
    if (isUploading) return;

    pauseTimer();

    // Stop any active sound playback
    await soundRef.current?.stopAsync().catch(() => {});
    await soundRef.current?.unloadAsync().catch(() => {});
    soundRef.current = null;

    let uri = previewUriRef.current;

    // If still recording, stop it now to get the URI
    if (!uri) {
      const rec = recordingRef.current;
      if (!rec) return;
      await rec.stopAndUnloadAsync();
      recordingRef.current = null;
      uri = rec.getURI();
    }

    if (!uri) {
      console.error('No audio URI to upload');
      return;
    }

    setStatus('uploading');

    try {
      const url = await uploadAudioToAWS(uri);
      console.log('Audio uploaded to AWS:', url);
      onSendSuccess?.(url);
    } catch (e) {
      console.error('Audio upload failed:', e);
      setStatus('preview_paused');
    }
  }, [isUploading, pauseTimer, onSendSuccess]);

  // ── Render ─────────────────────────────────────────────────────────────────

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(elapsed % 60).padStart(2, '0');

  const waveformFrozen = isPaused || isPreviewPaused || isUploading;

  return (
    <View style={styles.container}>
      {/* Delete */}
      <Pressable disabled={isUploading} hitSlop={8} style={styles.sideButton} onPress={handleDelete}>
        <DeleteIcon
          color={colors.semantics.cinnamonRedRed_1}
          fillColor="transparent"
          size={22}
          strokeWidth={1.8}
        />
      </Pressable>

      {/* Pill */}
      <View style={styles.pill}>
        {/* Pause / Resume (recording or playback) */}
        <Pressable
          disabled={isUploading}
          hitSlop={6}
          style={styles.pauseButton}
          onPress={inPreviewMode ? handlePlaybackPauseResume : handlePauseResume}
        >
          {isPaused || isPreviewPaused ? (
            <PlayIcon color={colors.common.white} size={14} />
          ) : (
            <PauseIcon color={colors.common.white} size={14} />
          )}
        </Pressable>

        {/* Waveform */}
        <View style={styles.waveform}>
          {BAR_PHASES.map((phase, i) => (
            <AnimatedBar key={i} isPaused={waveformFrozen} phase={phase} />
          ))}
        </View>

        {/* Timer */}
        <StyledText style={styles.timer} variant="c1-m">
          {`${mm}:${ss}`}
        </StyledText>

        {/* Test button — only visible when not in preview mode and not uploading */}
        {!inPreviewMode && !isUploading ? (
          <Pressable hitSlop={6} style={styles.testButton} onPress={handleTest}>
            <SpeakerIcon color={colors.background.tidalGreen} size={18} />
          </Pressable>
        ) : null}
      </View>

      {/* Send */}
      <Pressable
        disabled={isUploading}
        hitSlop={8}
        style={[styles.sideButton, isUploading && styles.dimmed]}
        onPress={handleSend}
      >
        {isUploading ? (
          <ActivityIndicator color={colors.common.white} size="small" />
        ) : (
          <SendArrowIcon />
        )}
      </Pressable>
    </View>
  );
};

export default VoiceMessageBar;
