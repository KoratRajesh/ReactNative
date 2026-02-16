import { Slider, StyledText, Switch } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@foundation';
import { useEffect, useState } from 'react';

const DistanceField = ({
  onChange,
  initialValue,
  maxDistance,
  minDistance,
  onAllowBeyondMaxDistance,
  isAllowBeyondMaxDistance,
  onInteractionStart,
}: {
  onChange: (value: number) => void;
  initialValue: number;
  maxDistance: number;
  minDistance: number;
  onAllowBeyondMaxDistance: (value: boolean) => void;
  isAllowBeyondMaxDistance: boolean;
  onInteractionStart?: () => void;
}) => {
  const [distance, setDistance] = useState<number>(initialValue);
  useEffect(() => {
    setDistance(initialValue);
  }, [initialValue]);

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
        borderWidth={1.6}
        initialValue={distance}
        max={maxDistance}
        min={minDistance}
        onSlidingStart={onInteractionStart}
        onChange={(value) => {
          setDistance(value);
          onChange(value);
        }}
      />
      <View style={styles.furtherAwayWrap}>
        <StyledText style={styles.furtherAway} variant="b2-m">
          See people slightly further away if I ran out
        </StyledText>
        <View style={styles.switchContainer}>
          <Switch
            isSelected={isAllowBeyondMaxDistance}
            onChange={onAllowBeyondMaxDistance}
          />
          {!!onInteractionStart && (
            <Pressable
              style={styles.switchOverlay}
              onPress={onInteractionStart}
            />
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  distanceText: { color: colors.typography.onyx },
  distanceTextBlue: { color: colors.primary.yaleBlue },
  furtherAway: { color: colors.typography.typoSecondary, flex: 1 },
  furtherAwayWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 20,
    paddingTop: 16,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  headerImage: {
    height: 16,
    width: 16,
  },
  switchContainer: {
    height: 32,
    position: 'relative',
    width: 56,
  },
  switchOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  wrapper: { gap: 8 },
});

export default DistanceField;
