import { StyledText } from '@components';
import { useFetchInitData, useSchmoozedYouMatchesV2 } from '@hooks';
import { getAge } from '@utils';
import FastImage from '@d11/react-native-fast-image';
import { Dimensions, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeartIcon } from '../../screens/Home/components';
import { useMemo } from 'react';
import styles from './styles';

const { width } = Dimensions.get('window');
const SIZE = (width - 64) / 5;
const paddingLeft = SIZE + 12;

const SchmoozedYouIntroduction = ({ onPressSchmoozeTab, onClose }) => {
  const { data } = useSchmoozedYouMatchesV2();

  const { data: intiData } = useFetchInitData();
  const shortcutTabVisible = useMemo(() => {
    return intiData?.userAppConfig.shortcutTabVisible;
  }, [intiData?.userAppConfig.shortcutTabVisible]);

  const { bottom } = useSafeAreaInsets();

  const schmoozedYouMatchList = useMemo(() => {
    if (!data) return [];
    return data.bucketedSyMatches.flatMap((bucket) => bucket.matches);
  }, [data]);

  if (!schmoozedYouMatchList || schmoozedYouMatchList.length <= 0) return null;

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={[styles.innerWrapper, { bottom: Math.max(bottom, 20) }]}>
        <Pressable style={styles.innerWrap} onPress={onPressSchmoozeTab}>
          <StyledText style={styles.title} variant="h3">
            See who likes you in ♥️ tab
          </StyledText>
          <FastImage
            resizeMode="contain"
            source={require('@images/interventions/bg-rim.webp')}
            style={{
              flex: 1,
              aspectRatio: 1,
              justifyContent: 'center',
            }}
          />
          <View style={styles.imageWrapper}>
            <FastImage
              source={{
                uri: schmoozedYouMatchList[0].otherUserProfile.userMedia[0]
                  .photoUrl,
              }}
              style={{
                aspectRatio: 1,
                borderRadius: 8,
              }}
            />
            <StyledText variant="b2-m">
              {schmoozedYouMatchList[0].otherUserProfile.firstName},{' '}
              {getAge(new Date(schmoozedYouMatchList[0].otherUserProfile.dob))}
            </StyledText>
          </View>
          <View style={styles.divider} />
          <StyledText
            variant="b2-m"
            style={{
              textAlign: 'center',
            }}
          >
            Check out their profile and Schmooze them back if you like them too!
          </StyledText>
        </Pressable>
        <View
          style={
            shortcutTabVisible
              ? { alignItems: 'center' }
              : { left: paddingLeft }
          }
        >
          <FastImage
            source={require('@images/interventions/tooltip.webp')}
            style={[styles.tooltip, shortcutTabVisible && { left: 0 }]}
          />
          <Pressable style={styles.heartIcon} onPress={onPressSchmoozeTab}>
            <HeartIcon isActive={false} />
          </Pressable>
        </View>
      </View>
    </View>
  );
};
export default SchmoozedYouIntroduction;
