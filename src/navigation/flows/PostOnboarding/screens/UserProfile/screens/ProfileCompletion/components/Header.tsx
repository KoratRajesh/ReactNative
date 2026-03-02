import { Pressable, View } from 'react-native';
import {
  BackWithShaftIcon,
  OutlinedText,
  ProgressBar,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';

type Props = {
  onTapBack: () => void;
  progress: number;
  title: string;
};

const Header = ({ onTapBack, progress, title }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <View style={styles.headerView}>
        <Pressable style={styles.backButtonWrap} onPress={onTapBack}>
          <BackWithShaftIcon size={dimensions[6]} strokeWidth={1.6} />
        </Pressable>
        <View style={styles.headerText}>
          <OutlinedText shadowVariant="sm" variant="h2-pro">
            {title}
          </OutlinedText>
        </View>
      </View>
      <View style={styles.progressBarWrapper}>
        <View style={styles.progressBar}>
          <ProgressBar
            backgroundColor={colors.divider.dividerBlueDiv}
            color={colors.primary.yaleBlue}
            progress={progress}
            variant="md"
          />
        </View>
        <StyledText variant="c1-m">{progress}%</StyledText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  backButtonWrap: {
    bottom: dimensions[3],
    left: dimensions[5],
    position: 'absolute',
    zIndex: 2,
  },
  headerText: { alignItems: 'center', flex: 1 },
  headerView: {
    flexDirection: 'row',
  },
  progressBar: { flex: 1 },
  progressBarWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[5],
  },
  wrapper: {
    backgroundColor: colors.background.arcticBlue,
    elevation: 4,
    gap: dimensions[3],
    paddingBottom: dimensions[2],
    shadowColor: colors.common.black,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
});

export default Header;
