import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import styles from './styles';

import ActionSection from '../ActionSection';
import { Props } from './types';
import { Tooltip } from '@components';

const GuideModal = ({
  onReportPress,
  schmoozeMatch,
  snoozeMatch,
  superVibeMatch,
  onPress,
}: Props) => {
  const [modalState, setModalState] = useState<'schmooze' | 'snooze'>(
    'schmooze'
  );
  const onPressBackground = () => {
    if (modalState == 'schmooze') {
      setModalState('snooze');
      return;
    }
    if (modalState == 'snooze') {
      onPress();
      return;
    }
  };
  const tooltipLabel =
    modalState == 'schmooze'
      ? 'Hit schmooze if you like ‘em'
      : 'Hit snooze if you didn’t like ‘em';
  const opacityRef = useRef(new Animated.Value(0));
  useEffect(() => {
    Animated.timing(opacityRef.current, {
      toValue: 1,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, []);
  return (
    <Animated.View style={[styles.wrapper, { opacity: opacityRef.current }]}>
      <Pressable style={styles.backgroundWrapper} onPress={onPressBackground} />

      <Pressable
        style={{ width: '100%', height: '100%', bottom: -26 }}
        onPress={onPressBackground}
      >
        <View
          style={{
            alignSelf: modalState == 'schmooze' ? 'flex-end' : 'flex-start',
            position: 'absolute',
            bottom: 180,
            opacity: 1,
          }}
        >
          <Tooltip
            colorScheme="blue"
            label={tooltipLabel}
            tipPosition="down"
            tipXOffset={modalState == 'schmooze' ? 130 : 60}
          />
        </View>
        <ActionSection
          fromGuideModal
          variant={'green'}
          onReportPress={onReportPress}
          onSchmooze={schmoozeMatch}
          onSnooze={snoozeMatch}
          onSuperVibe={superVibeMatch}
        />
      </Pressable>
    </Animated.View>
  );
};

export default GuideModal;
