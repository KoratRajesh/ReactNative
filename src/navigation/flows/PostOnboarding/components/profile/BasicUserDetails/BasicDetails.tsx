import { Pressable, View } from 'react-native';
import { Show, StyledText } from '@components';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { colors } from '@foundation';
import styles from './styles';

const BasicDetails = ({
  age,
  children,
  name,
  pronouns,
  style,
  isVerified,
  distance,
  gender,
  onClickVerifiedBadge,
  showActiveStatus,
}: Props) => {
  const onPressVerify = () => {
    if (onClickVerifiedBadge) {
      onClickVerifiedBadge();
    }
  };

  const renderedPronouns = pronouns?.map((item) => (
    <PronounChip key={item} pronoun={item} />
  ));

  const verifiedIcon =
    gender === 'Non-Binary'
      ? require('@images/profile-verification-screen/lgbt-verified.webp')
      : require('@images/profile-verification-screen/verified-icon.webp');

  return (
    <View style={[styles.wrapper, style]}>
      <View style={styles.namePronounsWrapper}>
        <View style={styles.nameWrapper}>
          <StyledText style={styles.name} variant="h2">
            {name}, {age}
          </StyledText>
          <Show when={isVerified}>
            <Pressable onPress={onPressVerify}>
              <FastImage
                source={verifiedIcon}
                style={{
                  height: 20,
                  width: 20,
                }}
              />
            </Pressable>
          </Show>
        </View>

        <View style={styles.pronounWrapper}>
          <Show when={showActiveStatus}>
            <View style={styles.activeStatus}>
              <View style={styles.activeIndicatorDot} />
              <StyledText
                style={{ color: colors.monoVariants.chillGrey_5 }}
                variant="b2-m"
              >
                Active now
              </StyledText>
            </View>
          </Show>
          {renderedPronouns}
          <Show when={distance ? distance <= 10 && distance >= 0 : false}>
            <PronounChip pronoun={`< ${distance} km away`} />
          </Show>
        </View>
      </View>

      {children}
    </View>
  );
};

export default BasicDetails;

const PronounChip = ({ pronoun }: { pronoun: string }) => {
  return (
    <View style={styles.buttonWrapper}>
      <StyledText
        style={{ color: colors.monoVariants.chillGrey_5 }}
        variant="b2-m"
      >
        {pronoun}
      </StyledText>
    </View>
  );
};
