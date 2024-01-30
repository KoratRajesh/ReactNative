import { ScreenFrame } from '@components';
import { useCallback } from 'react';

import type { Props } from './types';
import { UgcGuidelinesWrapper } from '../../components';

const TnCScreen = ({ navigation }: Props) => {
  const navigateToPreviousScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  return (
    <ScreenFrame>
      <UgcGuidelinesWrapper
        screen="tnc"
        showHeader={false}
        onHeaderButtonPress={navigateToPreviousScreen}
        onProceed={navigateToPreviousScreen}
      />
    </ScreenFrame>
  );
};

export default TnCScreen;
