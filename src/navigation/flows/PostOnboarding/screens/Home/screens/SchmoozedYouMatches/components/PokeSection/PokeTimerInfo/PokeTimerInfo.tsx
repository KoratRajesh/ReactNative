import { BaseButton, StyledText } from '@components';

import FastImage from '@d11/react-native-fast-image';
import { View } from 'react-native';

const PokeTimerInfo = ({
  profilePicUrl,
  name,
  timeLeft,
  onOpenProfile,
}: {
  profilePicUrl: string;
  name: string;
  timeLeft: number;
  onOpenProfile: () => void;
}) => {
  return (
    <View style={{ gap: 10, alignItems: 'center' }}>
      <FastImage
        source={{ uri: profilePicUrl }}
        style={{
          height: 120,
          width: 120,
          borderRadius: 60,
        }}
      />
      <StyledText>
        {name}&apos;s profile will expire in {timeLeft} minutes. Poke her before
        she disappears!
      </StyledText>
      <BaseButton
        label="Open profile"
        onPress={() => {
          onOpenProfile();
        }}
      />
    </View>
  );
};

export default PokeTimerInfo;
