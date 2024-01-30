import { View } from 'react-native';

import { ClockIcon, ContactIcon, StyledText } from '@components';

const InfoBottomSheet = () => {
  return (
    <View>
      <StyledText>Your crush</StyledText>
      <View
        style={{
          flexDirection: 'row',
        }}
      >
        <ContactIcon />
        <View>
          <StyledText>akslakslaskl</StyledText>
          <StyledText>+91 9407552095</StyledText>
        </View>
      </View>
      <View
        style={{
          flexDirection: 'row',
        }}
      >
        <ClockIcon />
        <View>
          <StyledText>akslakslaskl</StyledText>
          <StyledText>+91 9407552095</StyledText>
        </View>
      </View>
    </View>
  );
};

export default InfoBottomSheet;
