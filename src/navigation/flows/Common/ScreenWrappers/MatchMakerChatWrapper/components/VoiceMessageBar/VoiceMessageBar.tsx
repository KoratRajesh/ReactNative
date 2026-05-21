import { uploadAudioToS3 } from '@api';
import { DeleteIcon, PauseIcon, PlayIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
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
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import styles from './styles';

const BAR_COUNT = 12;
const MIN_BAR_H = 4;
const MAX_BAR_H = 22;
const RECORDING_OPTIONS = {
  ...Audio.RecordingOptionsPresets.HIGH_QUALITY,
  isMeteringEnabled: true,
};

// ─── Animated waveform bar ────────────────────────────────────────────────────

const AnimatedBar = ({ height }: { height: number }) => {
  const barH = useSharedValue(height);

  useEffect(() => {
    barH.value = withTiming(height, { duration: 80 });
  }, [height, barH]);

  const animStyle = useAnimatedStyle(() => ({ height: barH.value }));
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

// ─── Types ────────────────────────────────────────────────────────────────────

export interface VoiceMessageBarProps {
  onDelete: () => void;
  onSendSuccess?: (url: string) => void;
}

type Status = 'idle' | 'recording' | 'paused' | 'uploading';

// ─── Component ────────────────────────────────────────────────────────────────

const VoiceMessageBar = ({ onDelete, onSendSuccess }: VoiceMessageBarProps) => {
  const [status, setStatus] = useState<Status>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [barHeights, setBarHeights] = useState<number[]>(() =>
    Array(BAR_COUNT).fill(MIN_BAR_H)
  );

  const recordingRef = useRef<Audio.Recording | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isRecording = status === 'recording';
  const isPaused = status === 'paused';
  const isUploading = status === 'uploading';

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
            Platform.OS === 'ios'
              ? Linking.openURL('app-settings:')
              : Linking.openSettings(),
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

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        RECORDING_OPTIONS
      );

      if (!mounted) {
        await recording.stopAndUnloadAsync();
        return;
      }

      recordingRef.current = recording;

      // Drive bar heights from real-time microphone metering
      recording.setOnRecordingStatusUpdate((s) => {
        if (!s.isRecording) return;
        const db = s.metering ?? -160;
        // Map -60 dB (near-silence) → MIN_BAR_H, -5 dB (loud) → MAX_BAR_H
        const normalized = Math.max(0, Math.min(1, (db + 60) / 55));
        const h = MIN_BAR_H + normalized * (MAX_BAR_H - MIN_BAR_H);
        setBarHeights((prev) => [...prev.slice(1), h]);
      });
      recording.setProgressUpdateInterval(100);

      setStatus('recording');
      startTimer();
    };

    begin().catch(console.error);

    return () => {
      mounted = false;
      pauseTimer();
      recordingRef.current?.stopAndUnloadAsync().catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Pause / Resume recording ───────────────────────────────────────────────

  const handlePauseResume = useCallback(async () => {
    const rec = recordingRef.current;
    if (!rec || isUploading) return;

    if (isRecording) {
      await rec.pauseAsync();
      pauseTimer();
      setStatus('paused');
    } else if (isPaused) {
      await rec.startAsync();
      startTimer();
      setStatus('recording');
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [isRecording, isPaused, isUploading, pauseTimer, startTimer]);

  // ── Delete ─────────────────────────────────────────────────────────────────

  const handleDelete = useCallback(async () => {
    pauseTimer();
    await recordingRef.current?.stopAndUnloadAsync().catch(() => {});
    recordingRef.current = null;
    onDelete();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [pauseTimer, onDelete]);

  // ── Send ───────────────────────────────────────────────────────────────────

  const handleSend = useCallback(async () => {
    if (isUploading) return;
    pauseTimer();
    const rec = recordingRef.current;
    if (!rec) return;
    const uri = rec.getURI();
    await rec.stopAndUnloadAsync();
    recordingRef.current = null;
    if (!uri) return;
    setStatus('uploading');
    try {
      const url = await uploadAudioToS3(uri);
      onSendSuccess?.(url);
    } catch (e) {
      console.error('Audio upload failed:', e);
      setStatus('paused');
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [isUploading, pauseTimer, onSendSuccess]);

  // ── Render ─────────────────────────────────────────────────────────────────

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(elapsed % 60).padStart(2, '0');

  return (
    <View style={styles.container}>
      {/* Delete */}
      <Pressable
        disabled={isUploading}
        hitSlop={8}
        style={styles.sideButton}
        onPress={handleDelete}
      >
        <DeleteIcon
          color={colors.semantics.cinnamonRedRed_1}
          fillColor="transparent"
          size={22}
          strokeWidth={1.8}
        />
      </Pressable>

      {/* Pill */}
      <View style={styles.pill}>
        {/* Pause / Resume */}
        <Pressable
          disabled={isUploading}
          hitSlop={6}
          style={styles.pauseButton}
          onPress={handlePauseResume}
        >
          {isPaused ? (
            <PlayIcon
              color={colors.background.tidalGreen}
              size={dimensions[4]}
            />
          ) : (
            <PauseIcon
              color={colors.background.tidalGreen}
              size={dimensions[4]}
            />
          )}
        </Pressable>

        {/* Waveform */}
        <View style={styles.waveform}>
          {barHeights.map((h, i) => (
            <AnimatedBar key={i} height={h} />
          ))}
        </View>

        {/* Timer */}
        <StyledText style={styles.timer} variant="c1-m">
          {`${mm}:${ss}`}
        </StyledText>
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
          <Svg
            fill="none"
            height={dimensions[6]}
            viewBox="0 0 24 24"
            width={dimensions[6]}
          >
            <Path
              clipRule="evenodd"
              d="M5.83832 11.8184C5.89028 11.8061 5.94447 11.7996 6.00018 11.7996H11.0002C11.3868 11.7996 11.7004 12.1132 11.7004 12.4998C11.7004 12.8864 11.3868 13.2 11.0002 13.2H6.00018C5.94002 13.2 5.88163 13.1924 5.8259 13.1781L2.62319 20.0284C2.0778 21.1949 3.29554 22.402 4.45726 21.8464L22.1029 13.4072C22.8751 13.0379 22.8847 11.9421 22.1192 11.5593L4.43168 2.71554C3.27944 2.13942 2.0405 3.32606 2.56641 4.50205L5.83832 11.8184Z"
              fill={colors.common.white}
              fillRule="evenodd"
            />
          </Svg>
        )}
      </Pressable>
    </View>
  );
};

export default React.memo(VoiceMessageBar);
