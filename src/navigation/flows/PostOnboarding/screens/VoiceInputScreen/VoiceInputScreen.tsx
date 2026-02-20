import type { Props } from './types';
import { VoiceInputWrapper } from '../../../Common';
import { useCallback } from 'react';

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { type } = route.params;

  const onNavigateNext = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Home', { screen: 'MemeSwipe' });
    }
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
