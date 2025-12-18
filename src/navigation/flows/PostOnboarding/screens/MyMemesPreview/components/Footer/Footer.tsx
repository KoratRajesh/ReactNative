import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { Divider, Show, StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';
import type { IComplimentFooter, Props } from './types';
import { ReactNode } from 'react';
import { useNavigation } from '@react-navigation/native';
import { MatchSuggestionScreenNavigationProp } from '../../../MatchRec/types';
import { AnalyticsManager, EventEnum } from '@managers';

const showDivider = ['pendingMatch_compliment'];

const Footer = ({
  footerType,
  currentIndex,
  profileNudgePrompted = false,
  memes,
}: Props) => {
  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();
  const onPressCompliment = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGC,
      eventName: 'compliment from view all memes',
    });
    navigation.navigate('Compliment', {
      section: 'UGC_MEMES',
      index: currentIndex,
      memes,
      nudgePrompted: profileNudgePrompted,
      flow: 'normal',
      startTime: 0,
      fromAICompliment: false,
      sourceName: profileNudgePrompted
        ? 'U1 Profile | Popular Nudge'
        : 'U1 Profile',
    });
  };
  const shouldRenderDivider = showDivider.includes(footerType);
  let renderFooter: ReactNode = null;
  switch (footerType) {
    case 'pendingMatch_compliment':
      renderFooter = <ComplimentFooter onPressCompliment={onPressCompliment} />;
      break;

    default:
      break;
  }
  return (
    <>
      <Show when={shouldRenderDivider}>
        <View style={styles.dividerWrapper}>
          <Divider color={colors.typography.onyx} />
        </View>
      </Show>
      <View style={styles.wrapper}>{renderFooter}</View>
    </>
  );
};

export default Footer;

const ComplimentFooter = ({ onPressCompliment }: IComplimentFooter) => {
  return (
    <Pressable style={styles.complimentWrapper} onPress={onPressCompliment}>
      <FastImage
        resizeMode="contain"
        source={require('@images/common/GreenFlash.webp')}
        style={{ aspectRatio: 1, height: 20 }}
      />
      <StyledText style={{ color: colors.common.white }}>
        Compliment Meme
      </StyledText>
    </Pressable>
  );
};
