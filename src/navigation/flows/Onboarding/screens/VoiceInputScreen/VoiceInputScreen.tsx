import type { Props } from './types';
import { VoiceInputWrapper } from '../../../Common';
import { useCallback } from 'react';

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { type } = route.params;

  const onNavigateNext = useCallback(() => {
    navigation.navigate('NotificationPermission', { showProgress: true });
  }, [navigation]);

  const onClose = useCallback(() => {
    onNavigateNext();
  }, [onNavigateNext]);

  return (
    <VoiceInputWrapper
      flow={'profile'}
      type={type}
      onClose={onClose}
      onNavigateNext={onNavigateNext}
    />
  );
};

export default VoiceInputScreen;
