import { Pressable, View } from 'react-native';
import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import ShortcutIcon from '../../screens/Home/components/ShortcutIcon';

const ShortcutIntroduction = ({
  onPressShortcutTab,
  onClose,
}: {
  onClose?: () => void;
  onPressShortcutTab?: () => void;
}) => {
  // const { data: userInfo } = useUserDetailsQuery();
  // const isMale = useMemo(() => {
  //   return userInfo?.gender === 'Male';
  // }, [userInfo?.gender]);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.innerWrap}>
        <Pressable style={styles.innerWrapper} onPress={onPressShortcutTab}>
          <FastImage
            resizeMode="contain"
            source={require('@images/shortcut/shortcut-tooltip-icon.webp')}
            style={styles.shortcutImage}
          />
          <View style={styles.titleWrap}>
            <StyledText style={styles.title} variant="h3">
              SHORTCUT unlocked!
            </StyledText>
            <StyledText style={styles.subTitle}>
              Unlock hot profiles curated for you
            </StyledText>
          </View>
        </Pressable>
        <FastImage
          source={require('@images/interventions/tooltip.webp')}
          style={styles.tooltip}
        />
        <Pressable style={styles.shortcutIcon} onPress={onPressShortcutTab}>
          <ShortcutIcon isActive={false} />
        </Pressable>
      </View>
    </View>
  );
};

export default ShortcutIntroduction;
