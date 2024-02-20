import FastImage from 'react-native-fast-image';
import { View } from 'react-native';

import { BaseButton, Divider, ScreenFrame, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import type { Props } from './types';

const OtherTGLocationsScreen = ({ navigation, route }: Props) => {
  const onPressSubmit = () => {
    navigation.navigate('Home', { screen: 'MemeSwipe' });
  };
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={styles.innerWrapper}>
          <View style={styles.section}>
            <FastImage
              source={require('@images/location-permission-screen/location.webp')}
              style={styles.locationIcon}
            />
            <View style={{ alignSelf: 'center' }}>
              <StyledText variant="h2">
                You are in{' '}
                <StyledText style={{ color: colors.steelBlue }} variant="h2">
                  {route.params.userRegion.currentCity}
                </StyledText>
              </StyledText>
            </View>
          </View>
          <Divider color={colors.dividerColor} />
          <View style={styles.section}>
            <StyledText style={{ textAlign: 'center' }} variant="h4">
              {route.params.userRegion.header.split(' ').map((word) => {
                const isColoredText =
                  route.params.userRegion.highlightWordsHeader.includes(word);
                return (
                  <StyledText
                    key={word}
                    variant="h3"
                    style={{
                      color: isColoredText
                        ? colors.steelBlue
                        : colors.vampireBlack,
                    }}
                  >
                    {word}{' '}
                  </StyledText>
                );
              })}
            </StyledText>
            <StyledText style={styles.body} variant="b2-m">
              {route.params.userRegion.body}
            </StyledText>
          </View>
          <BaseButton label="Yes, get me in!" onPress={onPressSubmit} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default OtherTGLocationsScreen;
