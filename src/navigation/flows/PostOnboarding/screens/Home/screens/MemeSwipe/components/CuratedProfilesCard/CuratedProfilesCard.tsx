import {
  ArrowDivider,
  CardFrame,
  PrimaryButton,
  StyledGradientText,
  StyledText,
} from '@components';
import { Dimensions, StyleSheet, View } from 'react-native';
import { colors, dimensions } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import MeetIcon from '../../../../components/MeetIcon';
import { NavigationProp } from '../../types';
import { useNavigation } from '@react-navigation/native';
import { useOracleCuratedForYouQuery } from '@hooks';

const CuratedProfilesCard = () => {
  const { data: curatedProfiles } = useOracleCuratedForYouQuery({});
  const allProfiles = curatedProfiles?.categories
    ?.flatMap((category) => category.profiles)
    .slice(
      0,
      Math.min(
        3,
        curatedProfiles?.categories?.flatMap((category) => category.profiles)
          .length ?? 0
      )
    );
  const navigation = useNavigation<NavigationProp>();
  const onPressSeeAllProfiles = () => {
    navigation.navigate('Meet');
  };
  return (
    <CardFrame>
      <View style={styles.wrapper}>
        <LinearGradient
          colors={['#0C526A', '#030707']}
          locations={[0, 1]}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            flexDirection: 'column',
            justifyContent: 'center',
            paddingHorizontal: 20,
          }}
        >
          <StyledText
            style={{ textAlign: 'center', color: colors.background.arcticBlue }}
            variant="b-ultra"
          >
            Riya curated profiles for you
          </StyledText>
          <View style={styles.curatedTitleWrapper}>
            <ArrowDivider width={60} />
            <FastImage
              resizeMode="contain"
              source={require('@images/common/green-leaf.webp')}
              style={styles.leftLeaf}
            />
            <StyledGradientText
              colors={['#E1F5A2', '#8DCFA3']}
              style={styles.curatedTitleText}
              variant="h2"
            >
              Curated profiles
            </StyledGradientText>
            <FastImage
              resizeMode="contain"
              source={require('@images/common/green-leaf.webp')}
              style={styles.rightLeaf}
            />
            <ArrowDivider width={60} />
          </View>
          <View style={styles.profileImagesWrapper}>
            {allProfiles?.map((profile) => (
              <View key={profile.userId}>
                <FastImage
                  resizeMode="cover"
                  source={{ uri: profile.profilePhotoUrl }}
                  style={styles.profileImage}
                />
              </View>
            ))}
          </View>
          <PrimaryButton
            icon={<MeetIcon isActive />}
            label="See all profiles"
            size="lg"
            textColor={colors.primary.yaleBlue}
            variant="white"
            onPress={onPressSeeAllProfiles}
          />
        </LinearGradient>
      </View>
    </CardFrame>
  );
};

const styles = StyleSheet.create({
  curatedTitleText: {
    textAlign: 'center',
  },
  curatedTitleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    marginTop: dimensions[2],
  },
  leftLeaf: {
    height: 20,
    width: 8,
  },
  profileImage: {
    aspectRatio: 3 / 4,
    borderRadius: 20,
    height: (Dimensions.get('window').width - 40 - 40 - 20) / 3,
  },
  profileImagesWrapper: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    marginTop: 20,
  },
  rightLeaf: {
    height: 20,
    transform: [{ scaleX: -1 }],
    width: 8,
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
});

export default CuratedProfilesCard;
