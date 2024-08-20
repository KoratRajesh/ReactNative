import { AIResponseContainer, AIResponseLoadingContainer } from './Components';
import { BackWithShaftIcon, StyledText, TopNavIconButton } from '@components';

import { View } from 'react-native';

const DatingCoachResponseBottomSheet = () => {
  const onPressUseResponse = () => {};
  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
        }}
      >
        <TopNavIconButton icon={<BackWithShaftIcon />} />
        <StyledText>Dating Coach</StyledText>
      </View>
      <AIResponseLoadingContainer />
      <AIResponseContainer
        currentIndex={0}
        responses={[]}
        onPressUse={onPressUseResponse}
      />
    </View>
  );
};

export default DatingCoachResponseBottomSheet;
