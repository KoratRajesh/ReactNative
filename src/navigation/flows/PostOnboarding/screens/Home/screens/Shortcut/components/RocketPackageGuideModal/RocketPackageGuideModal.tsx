import { Pressable, View } from 'react-native';
import { useProfileBoostQuery } from '@hooks';
import FastImage from '@d11/react-native-fast-image';
import { Divider, PlusWithBgIcon, Show, StyledText } from '@components';
import { colors } from '@foundation';
import {
  ActivateBoostBlueView,
  ShortcutProfileTipsCard,
} from '@navigation/flows/PostOnboarding/screens/ProfileBoost';
import styles from './styles';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useEffect } from 'react';

const RocketPackageGuideModal = ({ onClose, onActivateBoost }: Props) => {
  const { data: profileBoostData } = useProfileBoostQuery({});
  const isProfileBoostActive =
    profileBoostData && profileBoostData.profileBoostEndTs > Date.now();

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.RocketPackageGuideModal,
      eventName: 'Appeared',
      properties: { is_boost_active: isProfileBoostActive },
    });
  }, [isProfileBoostActive]);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onClose} />
      <View style={styles.insideWrap}>
        <View style={styles.headerInfo}>
          <FastImage
            source={require('@images/common/shortcut.webp')}
            style={styles.shortcutIcon}
          />
          <View style={styles.plusWrapper}>
            <PlusWithBgIcon size={18} />
          </View>
          <FastImage
            source={require('@images/common/boost.webp')}
            style={styles.boostIcon}
          />
        </View>
        <StyledText style={styles.forBetter} variant="h4">
          For better result:
        </StyledText>
        <ShortcutProfileTipsCard
          description="React to the profiles from the shortcuts & memes"
          image={require('@images/profile-boost/shortcut.webp')}
        />
        <ShortcutProfileTipsCard
          description="Then activate the boost for better reach on those profiles"
          image={require('@images/profile-boost/rocket.webp')}
        />
        <Show when={!isProfileBoostActive}>
          <View style={styles.footerInfo}>
            <Divider color={colors.divider.dividerWhiteDiv} />
            <ActivateBoostBlueView
              title="Activate boost after reacting to all the profiles"
              onPressActivate={onActivateBoost}
            />
          </View>
        </Show>
      </View>
    </View>
  );
};

export default RocketPackageGuideModal;
