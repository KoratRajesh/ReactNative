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
  screen,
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
              icon={
                <CrossIcon
                  color={colors._newColors.primary.yaleBlue}
                  size={dimensions[4]}
                />
              }
              onPress={onHeaderButtonPress}
            />
          </View>
        </Show>
        <View style={styles.innerWrapper}>
          <View>
            <FlatList
              contentContainerStyle={{ gap: 16 }}
              data={data}
              renderItem={TnCItem}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={
                <View style={{ marginBottom: 20, gap: 20 }}>
                  <Show
                    when={screen === 'tnc'}
                    fallback={
                      <FastImage
                        style={[styles.image, styles.gif]}
                        source={{
                          uri: 'https://vormir.schmooze.tech/app-assets/gifs/moderation.gif',
                        }}
                      />
                    }
                  >
                    <FastImage
                      source={require('@images/UGCFlow/TnCBadge.webp')}
                      style={styles.image}
                    />
                  </Show>
                  <StyledText style={styles.headerText} variant="h3">
                    To give every one the best experience ...
                  </StyledText>
                </View>
              }
            />
          </View>
        </View>
        <View style={styles.buttonWrapper}>
          <StyledText
            variant="b2-m"
            style={{
              textAlign: 'center',
              color: colors._newColors.typography.onyx,
            }}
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
