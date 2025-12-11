import { ForwardIcon, StyledText, TextButton } from '@components';

import { View } from 'react-native';

const ReligionField = () => {
  return (
    <View>
      <StyledText>What are their religious beliefs?</StyledText>
      <TextButton icon={<ForwardIcon />} iconPosition="right" label="Add" />
    </View>
  );
};

export default ReligionField;
