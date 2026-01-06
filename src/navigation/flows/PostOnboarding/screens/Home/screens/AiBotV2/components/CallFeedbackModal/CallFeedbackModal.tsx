import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { StarIcon, StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import { convertBase100ToHex } from '@utils';
import { useState } from 'react';

const CallFeedbackModal = ({
  agentProfilePhoto,
  onDismiss,
  onSubmit,
  remainingCallDuration,
  isCallFree,
}: {
  agentProfilePhoto: string;
  onDismiss: () => void;
  onSubmit: ({ like, stars }: { like: boolean; stars: number }) => void;
  remainingCallDuration: number;
  isCallFree: boolean;
}) => {
  const callDuration = primitiveStorage.getNumber(
    MetaInfoStorageKeys.LastAiCallDuration
  );
  const NUM_OF_STARS = 5;
  const [selectedStars, setSelectedStars] = useState(0);

  const onStarPress = (index: number) => {
    setSelectedStars(index + 1);
    setTimeout(() => {
      if (index + 1 > 3) {
        onSubmit({ like: true, stars: index + 1 });
      } else {
        onSubmit({ like: false, stars: index + 1 });
      }
    }, 200);
  };

  const minutes = Math.floor(remainingCallDuration / 60);
  const seconds = remainingCallDuration % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(
    seconds
  ).padStart(2, '0')}`;
  const minText = minutes > 1 ? 'mins' : 'min';

  return (
    <Pressable style={styles.wrapper} onPress={onDismiss}>
      <View style={styles.container}>
        <FastImage
          source={{ uri: agentProfilePhoto }}
          style={{
            width: dimensions[10],
            height: dimensions[10],
            borderRadius: borderRadii.full,
          }}
        />
        {!!callDuration && (
          <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
            Call duration{' '}
            <StyledText variant="b2-m">
              {Math.floor(callDuration / 60)}:
              {Math.floor(callDuration % 60)
                .toString()
                .padStart(2, '0')}{' '}
              mins
            </StyledText>
          </StyledText>
        )}
        {!isCallFree && (
          <View
            style={{
              paddingHorizontal: dimensions[2],
              paddingVertical: dimensions[1],
              backgroundColor: colors.greenShades.gShadesGreen_10,
              borderRadius: borderRadii.md,
              flexDirection: 'row',
              borderWidth: 1,
              borderColor: colors.divider.dividerWhiteDiv,
            }}
          >
            <FastImage
              source={require('@images/call_with_gradient.webp')}
              style={{
                width: dimensions[4],
                height: dimensions[4],
                marginTop: 1,
                marginRight: dimensions[1],
              }}
            />
            <StyledText style={{ color: colors.typography.onyx }} variant="b1">
              <StyledText
                style={{ color: colors.typography.onyx }}
                variant="b2-m"
              >
                <StyledText
                  style={{ color: colors.primary.yaleBlue }}
                  variant="b2-m"
                >
                  {formattedTime}
                </StyledText>
                {minText} left
              </StyledText>
            </StyledText>
          </View>
        )}
        <View
          style={{
            height: 1,
            width: '100%',
            backgroundColor: colors.divider.dividerWhiteDiv,
          }}
        />
        <StyledText
          variant="b2-m"
          style={{
            color: colors.typography.onyx,
          }}
        >
          How was the experience?
        </StyledText>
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
    alignItems: 'center',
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
