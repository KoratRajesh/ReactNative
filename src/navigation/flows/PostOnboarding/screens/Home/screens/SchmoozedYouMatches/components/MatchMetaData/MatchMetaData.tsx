import { Pressable, ScrollView, View } from 'react-native';
import { Props } from './types';
import { LinearGradient } from 'expo-linear-gradient';
import { Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { getAge } from '@utils';

const MatchMetaData = ({
  name,
  dob,
  humorMatchPercentage,
  isVerified,
  hasUserAction,
  compliment,
  isSuperLiked,
  showOtherInfoList = false,
  activityStatus,
  matchProfileHighlights,
}: Props) => {
  const age = getAge(new Date(dob));
  return (
    <View style={styles.wrapper}>
      <LinearGradient
        locations={[0, 0.22, 0.31, 0.37, 1]}
        style={styles.gradientBg}
        colors={[
          'rgba(0, 0, 0, 0.72)',
          'rgba(0, 0, 0, 0.60)',
          'rgba(0, 0, 0, 0.30)',
          'rgba(0, 0, 0, 0)',
          'rgba(0, 0, 0, 0)',
        ]}
      />
      <View style={[styles.metaData, { bottom: hasUserAction ? 4 : 8 }]}>
        <View style={styles.detailWrapper}>
          <View style={styles.nameWrapper}>
            <StyledText
              ellipsizeMode="tail"
              numberOfLines={1}
              style={[styles.text, { maxWidth: isVerified ? '70%' : '80%' }]}
              variant="h4"
            >{`${name}`}</StyledText>
            <StyledText style={styles.text}>{`, ${age}`}</StyledText>
            <Show when={isVerified}>
              <FastImage
                source={require('@images/profile-verification-screen/verified-icon.webp')}
                style={styles.verifiedIcon}
              />
            </Show>
          </View>
          <Show
            when={showOtherInfoList}
            fallback={
              <StyledText style={styles.flashText} variant="c1">{`${
                humorMatchPercentage % 1 > 0.09
                  ? humorMatchPercentage.toFixed(1)
                  : Math.floor(humorMatchPercentage)
              }% match`}</StyledText>
            }
          >
            <ScrollView
              horizontal
              nestedScrollEnabled
              scrollEventThrottle={16}
              showsHorizontalScrollIndicator={false}
            >
              {!!activityStatus && <ActiveTag title={activityStatus || ''} />}
              {(matchProfileHighlights || []).map((_item, index) => {
                return (
                  <Pressable
                    key={_item.text}
                    style={[
                      styles.tagItem,
                      !activityStatus && !index
                        ? styles.tagItemFirst
                        : styles.tagItemNotFirst,
                      styles.pokedYouTagItemBlack,
                    ]}
                  >
                    {!!_item.iconUrl && (
                      <FastImage
                        source={{ uri: _item.iconUrl }}
                        style={styles.tagIcon}
                      />
                    )}
                    <StyledText style={styles.tagText} variant="c1-m">
                      {_item.text}
                    </StyledText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Show>
        </View>
        <Show when={hasUserAction}>
          <View style={styles.hasUserAction}>
            <Show when={isSuperLiked}>
              <FastImage
                source={require('@images/common/supervibe-s.webp')}
                style={styles.supervibeIcon}
              />
            </Show>
            <StyledText numberOfLines={2} style={{ flex: 1 }} variant="b2-m">
              {isSuperLiked ? 'Supervibed you' : compliment}
            </StyledText>
          </View>
        </Show>
      </View>
    </View>
  );
};

export default MatchMetaData;

export const ActiveTag = ({ title }: { title: string }) => {
  return (
    <Pressable
      style={[styles.tagItemFirst, styles.tagItem, styles.pokedYouTagItemBlack]}
    >
      <View style={styles.activeIndicatorDot} />
      <StyledText style={styles.tagText} variant="c1-m">
        {title}
      </StyledText>
    </Pressable>
  );
};
