import { ForwardIcon, StyledText, TextButton } from '@components';

import { View } from 'react-native';

const DatingGoalField = () => {
  return (
    <View>
      <StyledText>What&apos;s their dating goal?</StyledText>
      <TextButton icon={<ForwardIcon />} iconPosition="right" label="Add" />
    </View>
  );
};

export default DatingGoalField;
