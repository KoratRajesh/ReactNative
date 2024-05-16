import { View, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';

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
  meme,
  profileNudgePrompted = false,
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
      nudgePrompted: profileNudgePrompted,
      flow: 'normal',
      meta: {
        meme,
      },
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
          <Divider color={colors._newColors.typography.onyx} />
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
      <StyledText style={{ color: colors._newColors.common.white }}>
        Compliment Meme
      </StyledText>
    </Pressable>
  );
};
