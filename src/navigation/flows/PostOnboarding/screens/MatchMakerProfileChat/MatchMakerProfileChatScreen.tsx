import { useCallback } from 'react';
import { View } from 'react-native';
import { Props } from './types';
import MatchMakerChatWrapper from '@navigation/flows/Common/ScreenWrappers/MatchMakerChatWrapper/MatchMakerChatWrapper';

const MatchMakerProfileChatScreen = ({ navigation, route }: Props) => {
  const { type, source, onSuccess } = route.params;

  const onClose = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  return (
    <View style={{ flex: 1 }}>
      <MatchMakerChatWrapper
        flow="matchmaker_tab"
        source={source}
        type={type}
        onPressStopChat={onClose}
        onSuccess={onSuccess}
      />
    </View>
  );
};

export default MatchMakerProfileChatScreen;
