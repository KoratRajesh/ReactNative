import type { Props } from './types';
import { VoiceInputWrapper } from '../../../Common';
import { useCallback } from 'react';

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { type, onSuccess } = route.params;

  const onNavigateNext = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      onSuccess?.();
    }
  }, [navigation, onSuccess]);

  const onClose = useCallback(() => {
    onNavigateNext();
  }, [onNavigateNext]);

  return (
    <VoiceInputWrapper
      flow={'profile'}
      type={type}
      onClose={onClose}
      onSuccess={onNavigateNext}
    />
  );
};

export default VoiceInputScreen;
