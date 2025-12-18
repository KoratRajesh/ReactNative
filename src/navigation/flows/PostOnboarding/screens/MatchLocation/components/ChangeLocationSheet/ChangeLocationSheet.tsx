import { Keyboard, Pressable } from 'react-native';

import { StyledText } from '@components';

import { EventEnum } from '@managers';
import { useLogMatchLocationEvent } from '@utils/analytics/logMatchLocationEvent';
import { useEffect } from 'react';
import ChangeLocationModal from '../ChangeLocationModal';
import styles from './styles';
import type { Props } from './types';

const ChangeLocationSheet = ({ onPress }: Props) => {
  const dismissKeyboard = () => Keyboard.dismiss();
  const logMatchLocationEvent = useLogMatchLocationEvent();
  useEffect(() => {
    logMatchLocationEvent(EventEnum.ChangeMatchLocationBS, 'Appeared', {});
  }, [logMatchLocationEvent]);
  return (
    <Pressable style={styles.wrapper} onPress={dismissKeyboard}>
      <StyledText style={{ textAlign: 'center' }} variant="h3">
        Change your match location
      </StyledText>
      <ChangeLocationModal onClose={onPress} />
    </Pressable>
  );
};

export default ChangeLocationSheet;
