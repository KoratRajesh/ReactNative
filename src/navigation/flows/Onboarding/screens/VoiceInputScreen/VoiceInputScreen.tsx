import type { Props } from './types';
import { VoiceInputWrapper } from '../../../Common';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

const VoiceInputScreen = ({ navigation, route }: Props) => {
  const { type } = route.params;
  const onNavigateNext = useCallback(() => {
    if (type === 'about_me') {
      navigation.navigate('NotificationPermission', { showProgress: true });
    } else {
      navigation.navigate('AppIntroVideo');
    }
  }, [navigation, type]);

  const onClose = useCallback(() => {
    onNavigateNext();
  }, [onNavigateNext]);

  return (
    <View style={styles.flex1}>
      <VoiceInputWrapper
        flow={'onboarding'}
        type={type}
        onClose={onClose}
        onNavigateNext={onNavigateNext}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
});

export default VoiceInputScreen;
