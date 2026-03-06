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
import FastImage from '@d11/react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';

import { useAppAssets, useFetchInitData } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TnCItem } from './components';
import { styles } from './styles';
import { Props } from './types';
import { useCallback } from 'react';

const UgcGuidelinesWrapper = ({
  showHeader = true,
  onHeaderButtonPress,
  onProceed,
  screen,
  forTncAccept = false,
}: Props) => {
  const title = forTncAccept ? 'Accept & continue' : 'Ok, got it';
  const { data } = useFetchInitData({
    select: (data) => data.ugcTermsAndConditions,
  });
  const { data: gif } = useAppAssets({
    select: (data) => data.gifs['moderation'],
  });
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const renderItem = useCallback(
    ({
      item,
    }: {
      item: {
        iconUrl?: string;
        icon?: string;
        text: string;
      };
    }) => {
      return <TnCItem item={item} />;
    },
    []
  );
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <Show when={showHeader}>
          <View style={styles.header}>
            <TopNavIconButton
              icon={
                <CrossIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[5]}
                />
              }
              onPress={onHeaderButtonPress}
            />
          </View>
        </Show>
        <View style={styles.innerWrapper}>
          <View>
            <FlatList
              contentContainerStyle={styles.contentContainerStyle}
              data={data}
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={
                <View style={styles.listHeaderComponent}>
                  <Show
                    when={screen === 'tnc'}
                    fallback={
                      <FastImage
                        source={{ uri: gif }}
                        style={[styles.image, styles.gif]}
                      />
                    }
                  >
                    <FastImage
                      source={require('@images/UGCFlow/TnCBadge.webp')}
                      style={styles.image}
                    />
                  </Show>
                  <StyledText style={styles.headerText} variant="h3">
                    To give every one the best experience...
                  </StyledText>
                </View>
              }
            />
          </View>
        </View>
        <View style={styles.buttonWrapper}>
          <StyledText style={styles.bottomInfo} variant="b2-m">
            Every meme you upload will be moderated and before it is shown to
            other users
          </StyledText>
          <BaseButton label={title} onPress={onProceed} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default UgcGuidelinesWrapper;
