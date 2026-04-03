import { useEffect, useRef, useState } from 'react';

import { StyleSheet } from 'react-native';
import { StyledText } from '@components';
import { colors } from '@foundation';

interface ThinkingTextProps {
  text: string;
  speedMs?: number;
}

const ThinkingText = ({ text, speedMs = 40 }: ThinkingTextProps) => {
  const [displayed, setDisplayed] = useState('');
  const indexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Reset for new text
    setDisplayed('');
    indexRef.current = 0;

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      indexRef.current += 1;
      setDisplayed(text.slice(0, indexRef.current));

      if (indexRef.current >= text.length) {
        if (timerRef.current) clearInterval(timerRef.current);
      }
    }, speedMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [text, speedMs]);

  return (
    <StyledText numberOfLines={2} style={styles.text} variant="b2-m">
      {displayed}
    </StyledText>
  );
};

const styles = StyleSheet.create({
  text: {
    color: colors.common.white,
    textAlign: 'center',
  },
});

export default ThinkingText;
