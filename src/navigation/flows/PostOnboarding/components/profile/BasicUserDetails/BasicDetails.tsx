import { Pressable, View } from 'react-native';

import FastImage from 'react-native-fast-image';

import { Show, StyledText } from '@components';

import styles from './styles';

import { Props } from './types';

const BasicDetails = ({
  age,
  children,
  name,
  pronouns,
  style,
  isVerified,
  onClickVerifiedBadge,
}: Props) => {
  const pronounsLabel = pronouns ? pronouns.join(', ') : null;
  const onPressVerify = () => {
    if (onClickVerifiedBadge) {
      onClickVerifiedBadge();
    }
  };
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
                source={require('@assets/images/profile-verification-screen/verified-icon.webp')}
                style={{
                  height: 20,
                  width: 20,
                }}
              />
            </Pressable>
          </Show>
        </View>
        <Show when={!!pronouns && pronouns.length > 0}>
          <StyledText style={styles.pronouns} variant="b2-m">
            {pronounsLabel}
          </StyledText>
        </Show>
      </View>

      {children}
    </View>
  );
};

export default BasicDetails;
