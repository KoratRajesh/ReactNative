import { ForwardIcon, StyledText, TextButton } from '@components';

import { View } from 'react-native';

const DrinkingField = () => {
  return (
    <View>
      <StyledText>Do they drink?</StyledText>
      <TextButton icon={<ForwardIcon />} iconPosition="right" label="Add" />
    </View>
  );
};

export default DrinkingField;
