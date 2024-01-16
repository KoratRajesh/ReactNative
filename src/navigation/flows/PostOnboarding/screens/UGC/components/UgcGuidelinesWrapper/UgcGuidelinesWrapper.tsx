import {
  BaseButton,
  CrossIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';

import { useFetchInitData } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TnCItem } from './components';
import { styles } from './styles';
import { Props } from './types';

const UgcGuidelinesWrapper = ({
  showHeader = true,
  onHeaderButtonPress,
  onProceed,
}: Props) => {
  const { data } = useFetchInitData({
    select: (data) => data.ugcTermsAndConditions,
  });
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <Show when={showHeader}>
          <View style={styles.header}>
            <TopNavIconButton
              icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
              onPress={onHeaderButtonPress}
            />
          </View>
        </Show>
        <View style={styles.innerWrapper}>
          <FastImage
            source={require('@images/UGCFlow/TnCBadge.webp')}
            style={styles.image}
          />
          <StyledText style={styles.headerText} variant="h3">
            To give every one the best experience ...
          </StyledText>
          <View style={styles.flatlistContainer}>
            <FlatList
              data={data}
              renderItem={TnCItem}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
        <View style={styles.buttonWrapper}>
          <StyledText
            style={{ textAlign: 'center', color: colors.onyxBlue }}
            variant="b2-m"
          >
            Every meme you upload will be moderated and before it is shown to
            other users
          </StyledText>
          <BaseButton label="Ok, got it" onPress={onProceed} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default UgcGuidelinesWrapper;
