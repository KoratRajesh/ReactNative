import { StyledText } from '@components';
import { View } from 'react-native';

import type { Props } from './types';

const FaqSheet = ({ selectedFaq }: Props) => {
  console.log(selectedFaq);
  return (
    <View>
      <StyledText>FaqSheet</StyledText>
    </View>
  );
};

export default FaqSheet;
