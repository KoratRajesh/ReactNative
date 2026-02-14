import { Pressable, View } from 'react-native';
import { CrossIcon, StyledText, TopNavIconButton } from '@components';
import { dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';
import { useFetchAvailableItems } from '@hooks';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import { ChipSection } from '@navigation/flows/PostOnboarding/screens/Compliment/components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BG_COLORS = ['#0C6267', '#05252C'];
const Header = ({
  navigateToPrevScreen,
  onTap0Count,
  eligibleForAiCompliment,
  captionAdded,
  forPoke = false,
}: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(dimensions[12], top),
  };
  const { data: availableItems } = useFetchAvailableItems();
  const totalPoke = availableItems?.itemsAvailable?.poke ?? 0;
  const totalCompliment = availableItems?.itemsAvailable?.compliment ?? 0;
  const totalCount = forPoke ? totalPoke : totalCompliment;

  const onTapCOunt = () => {
    if (totalCount === 0) onTap0Count();
  };

  return (
    <View style={[styles.headerWrapper, wrapperStyles]}>
      <TopNavIconButton
        icon={<CrossIcon size={dimensions[6]} />}
        onPress={navigateToPrevScreen}
      />
      <Pressable style={styles.countView} onPress={onTapCOunt}>
        <LinearGradient
          colors={BG_COLORS}
          locations={[0, 1]}
          style={styles.countBg}
        />
        <FastImage
          style={styles.complimentIcon}
          source={
            forPoke
              ? require('@images/poke/poke.webp')
              : require('@images/match-recommendation-screen/thunder.webp')
          }
        />
        <StyledText style={styles.countText} variant="b2-m">
          {`${totalCount}${totalCount > 0 ? ' left' : ''}`}
        </StyledText>
      </Pressable>
      <ChipSection
        captionAdded={captionAdded}
        eligibleForAiCompliment={eligibleForAiCompliment}
      />
    </View>
  );
};

export default Header;
