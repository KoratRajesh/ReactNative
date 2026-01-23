import { Slider, StyledText } from '@components';

import FastImage from '@d11/react-native-fast-image';
import { View } from 'react-native';
import { colors } from '@foundation';
import { useState } from 'react';

const DistanceField = ({ onChange }: { onChange: (value: number) => void }) => {
  const [distance, setDistance] = useState<number>(100);
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <FastImage
          source={require('@images/match-recommendation-screen/location-blue.webp')}
          style={{ width: 16, height: 16 }}
        />
        <StyledText>Set a distance range</StyledText>
      </View>
      <StyledText
        variant="b2-m"
        style={{
          color: colors.typography.onyx,
        }}
      >
        Up to{' '}
        <StyledText style={{ color: colors.primary.yaleBlue }} variant="b2-m">
          {distance}
        </StyledText>{' '}
        Km away
      </StyledText>
      <Slider
        liveUpdate
        initialValue={distance}
        max={100}
        min={5}
        onChange={(value) => {
          setDistance(value);
          onChange(value);
        }}
      />
    </View>
  );
};

export default DistanceField;
