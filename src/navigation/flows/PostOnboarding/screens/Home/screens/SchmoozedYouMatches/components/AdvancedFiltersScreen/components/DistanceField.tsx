import { Slider, StyledText } from '@components';

import { View } from 'react-native';
import { useState } from 'react';

const DistanceField = () => {
  const [distance, setDistance] = useState<number>(100);
  return (
    <View>
      <StyledText>Distance</StyledText>
      <StyledText>Up to {distance} Km away</StyledText>
      <Slider
        initialValue={distance}
        max={100}
        min={5}
        onChange={setDistance}
      />
    </View>
  );
};

export default DistanceField;
