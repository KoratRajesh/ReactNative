import { ClockIcon, PrimaryButton, StyledText } from '@components';
import { StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import { Gender } from '@types';

const COLOR = '#093B5D';
const PokeTimerInfo = ({
  profilePicUrl,
  name,
  timeLeft,
  onOpenProfile,
  isButtonHidden = false,
  gender,
}: {
  profilePicUrl: string;
  name: string;
  timeLeft: string;
  onOpenProfile: () => void;
  isButtonHidden?: boolean;
  gender: Gender;
}) => {
  console.log('gender', gender);
  return (
    <View style={styles.container}>
      <FastImage source={{ uri: profilePicUrl }} style={styles.profilePic} />
      <View style={styles.timerContainer}>
        <ClockIcon
          color={colors.background.tidalGreen}
          isWithGradient={false}
          size={12}
          strokeWidth={2}
        />

        <StyledText
          style={{ color: colors.background.tidalGreen }}
          variant="c1-m"
        >
          Expires in {timeLeft}
        </StyledText>
      </View>

      <StyledText style={styles.nameText} variant="b-ultra">
        {name}&apos;s profile will expire in {timeLeft}. Poke{' '}
        {gender == 'Female' ? 'her' : gender == 'Male' ? 'him' : 'them'} before{' '}
        {gender == 'Female' ? 'she' : gender == 'Male' ? 'he' : 'they'}{' '}
        disappears!
      </StyledText>
      {!isButtonHidden && (
        <View style={{ width: '100%' }}>
          {!isButtonHidden && (
            <PrimaryButton
              label="Open profile"
              size="lg"
              onPress={() => {
                onOpenProfile();
              }}
            />
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 20,
  },
  nameText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  profilePic: {
    borderRadius: 60,
    height: 120,
    width: 120,
  },
  timerContainer: {
    alignItems: 'center',
    backgroundColor: COLOR,
    borderRadius: borderRadii.md,
    flexDirection: 'row',
    gap: dimensions[0.5],
    paddingHorizontal: dimensions[1],
    paddingVertical: dimensions[1],
    position: 'absolute',
    top: 100,
  },
});

export default PokeTimerInfo;
