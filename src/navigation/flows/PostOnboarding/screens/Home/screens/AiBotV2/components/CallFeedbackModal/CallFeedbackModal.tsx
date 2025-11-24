import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { StarIcon, StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import { convertBase100ToHex } from '@utils';
import { useState } from 'react';

const CallFeedbackModal = ({
  agentProfilePhoto,
  onDismiss,
  onSubmit,
}: {
  agentProfilePhoto: string;
  onDismiss: () => void;
  onSubmit: ({ like }: { like: boolean }) => void;
}) => {
  const NUM_OF_STARS = 5;
  const [selectedStars, setSelectedStars] = useState(0);

  const onStarPress = (index: number) => {
    setSelectedStars(index + 1);
    if (index + 1 > 3) {
      onSubmit({ like: true });
    } else {
      onSubmit({ like: false });
    }
  };

  return (
    <Pressable style={styles.wrapper} onPress={onDismiss}>
      <View style={styles.container}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: dimensions[4],
          }}
        >
          <FastImage
            source={{ uri: agentProfilePhoto }}
            style={{
              width: dimensions[10],
              height: dimensions[10],
              borderRadius: borderRadii.full,
            }}
          />
          <View>
            <StyledText
              variant="h3"
              style={{
                color: colors.typography.vampireBlack,
              }}
            >
              Voice chat ended
            </StyledText>
            <StyledText
              variant="b2-m"
              style={{
                color: colors.typography.onyx,
              }}
            >
              How was the experience?
            </StyledText>
          </View>
        </View>
        <View
          style={{
            flexDirection: 'row',
            gap: dimensions[2],
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {Array.from({ length: NUM_OF_STARS }).map((_, index) => (
            <Pressable key={index} onPress={() => onStarPress(index)}>
              <StarIcon
                color={colors.primary.yaleBlue}
                size={dimensions[7]}
                fillColor={
                  selectedStars >= index + 1
                    ? colors.primary.yaleBlue
                    : colors.common.white
                }
              />
            </Pressable>
          ))}
        </View>
      </View>
    </Pressable>
  );
};

export default CallFeedbackModal;

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[4],
    padding: dimensions[4],
    position: 'absolute',
    width: Dimensions.get('window').width - 40,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(70),
    flex: 1,
    justifyContent: 'center',
  },
});
