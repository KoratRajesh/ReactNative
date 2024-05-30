import { Pressable, View } from 'react-native';
import { BackWithShaftIcon, Show, StyledText } from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { dimensions } from '@foundation';

const FeaturedTitle = ({
  navigateToMemeProfile,
  type,
  showButton,
  hasUploaded,
}: Props) => {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: !showButton ? 'flex-start' : 'space-between',
        alignItems: 'center',
      }}
    >
      <Show
        when={type !== 'UGC_FEATURED_CREATOR'}
        fallback={
          <Show when={hasUploaded}>
            <StyledText variant="h4">My memes</StyledText>
          </Show>
        }
      >
        <View style={styles.titleView}>
          <StyledText style={styles.title} variant="h4">
            Featured Creator
          </StyledText>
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
