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

const RocketPackageGuideModal = ({ onClose, onActivateBoost }: Props) => {
  const { data: profileBoostData } = useProfileBoostQuery({});
  const isProfileBoostActive =
    profileBoostData && profileBoostData.profileBoostEndTs > Date.now();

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
          image={require('@images/profile-boost/boost-swipe-meme.webp')}
        />
        <ShortcutProfileTipsCard
          description="Then activate the boost for better reach on those profiles"
          image={require('@images/profile-boost/boost-verification.webp')}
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
