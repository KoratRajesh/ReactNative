import { useCallback } from 'react';
import { View } from 'react-native';
import { MatchMakerChatWrapper } from '../../../Common/ScreenWrappers/MatchMakerChatWrapper/MatchMakerChatWrapper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingFlowStackParamList } from '../../types';

type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'MatchMakerOnboardingChat'
>;

const MatchMakerOnboardingChatScreen = ({ navigation, route }: Props) => {
  const { type, source, onSuccess } = route.params ?? {};

  const onClose = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  return (
    <View style={{ flex: 1 }}>
      <MatchMakerChatWrapper
        source={source}
        type={type}
        onClose={onClose}
        onSuccess={onSuccess}
      />
    </View>
  );
};

export default MatchMakerOnboardingChatScreen;
