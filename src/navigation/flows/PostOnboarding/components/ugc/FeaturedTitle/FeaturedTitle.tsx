import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { BackWithShaftIcon, GradientText, Show, StyledText } from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { dimensions } from '@foundation';
import { useAppAssets } from '@hooks';

const FeaturedTitle = ({
  navigateToMemeProfile,
  type,
  showButton,
  hasUploaded,
}: Props) => {
  const { data: leaves } = useAppAssets({
    select: (data) => data.other.leaves,
  });

  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: !showButton ? 'flex-start' : 'space-between',
        alignItems: 'center',
      }}
    >
      <Show
        when={type === 'UGC_FEATURED_CREATOR'}
        fallback={
          <Show when={hasUploaded}>
            <StyledText variant="h4">My memes</StyledText>
          </Show>
        }
      >
        <View style={styles.titleView}>
          <FastImage
            style={[styles.leaves, { transform: [{ scaleX: -1 }] }]}
            source={{
              uri: leaves,
            }}
          />
          <GradientText style={styles.title} variant="h4">
            Featured Creator
          </GradientText>
          <FastImage
            style={styles.leaves}
            source={{
              uri: leaves,
            }}
          />
        </View>
      </Show>
      <Show when={showButton}>
        <Pressable
          style={[styles.nextButton, { transform: [{ scaleX: -1 }] }]}
          onPress={navigateToMemeProfile}
        >
          <BackWithShaftIcon size={dimensions[4]} />
        </Pressable>
      </Show>
    </View>
  );
};

export default FeaturedTitle;
