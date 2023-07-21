import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { BackWithShaftIcon, GradientText, Show, StyledText } from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';

const FeaturedTitle = ({ navigateToMemeProfile, type, showButton }: Props) => {
  const { data: name } = useUserDetailsQuery({
    select: (data) => data.firstName,
  });
  console.log(showButton);
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: !showButton ? 'center' : 'space-between',
      }}
    >
      <Show
        fallback={<StyledText variant="h4">{`${name}'s`} memes</StyledText>}
        when={type === 'UGC_FEATURED_CREATOR'}
      >
        <View style={styles.titleView}>
          <Image
            source={require('@images/UGCFlow/leaves.webp')}
            style={[styles.leaves, { transform: [{ scaleX: -1 }] }]}
          />
          <GradientText style={styles.title} variant="h4">
            Featured Creator
          </GradientText>
          <Image
            source={require('@images/UGCFlow/leaves.webp')}
            style={styles.leaves}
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
