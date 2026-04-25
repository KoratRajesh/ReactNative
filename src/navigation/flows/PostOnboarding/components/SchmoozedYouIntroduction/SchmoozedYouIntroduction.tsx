import { Dimensions, Pressable, View } from 'react-native';
import React, { useMemo } from 'react';
import { useSchmoozedYouMatchesV2, useShortcutTabVisible } from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { HeartIcon } from '../../screens/Home/components';
import { StyledText } from '@components';
import { getAge } from '@utils';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const SchmoozedYouIntroduction = ({ onPressSchmoozeTab, onClose }) => {
  const { data } = useSchmoozedYouMatchesV2();
  const shortcutTabVisible = useShortcutTabVisible();
  const totalTabs = shortcutTabVisible ? 6 : 5;
  const paddingRight = (width - 30) / totalTabs - 4;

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
                uri:
                  schmoozedYouMatchList[0].otherUserProfile.profilePhotoUrl ??
                  '',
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
        <View style={{ alignItems: 'flex-end', right: paddingRight }}>
          <FastImage
            source={require('@images/interventions/tooltip.webp')}
            style={styles.tooltip}
          />
          <Pressable style={styles.heartIcon} onPress={onPressSchmoozeTab}>
            <HeartIcon isActive={false} theme={'light'} />
          </Pressable>
        </View>
      </View>
    </View>
  );
};
export default React.memo(SchmoozedYouIntroduction);
