import { Slider, StyledText } from '@components';

import FastImage from '@d11/react-native-fast-image';
import { StyleSheet, View } from 'react-native';
import { colors } from '@foundation';
import { useState } from 'react';

const DistanceField = ({
  onChange,
  initialValue = 100,
}: {
  onChange: (value: number) => void;
  initialValue?: number;
}) => {
  const [distance, setDistance] = useState<number>(initialValue);
  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <FastImage
          source={require('@images/match-recommendation-screen/location-blue.webp')}
          style={styles.headerImage}
        />
        <StyledText>Set a distance range</StyledText>
      </View>
      <StyledText style={styles.distanceText} variant="b2-m">
        Up to{' '}
        <StyledText style={styles.distanceTextBlue} variant="b2-m">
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

const styles = StyleSheet.create({
  distanceText: { color: colors.typography.onyx },
  distanceTextBlue: { color: colors.primary.yaleBlue },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  headerImage: {
    height: 16,
    width: 16,
  },
  wrapper: { gap: 8 },
});

export default DistanceField;
