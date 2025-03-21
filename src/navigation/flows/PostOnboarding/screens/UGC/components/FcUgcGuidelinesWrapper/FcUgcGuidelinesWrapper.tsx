import {
  BaseButton,
  CrossIcon,
  ScreenFrame,
  Show,
  StyledText,
  TickIcon,
  TopNavIconButton,
} from '@components';
import { colors, dimensions, GTMaruFont } from '@foundation';
import { Dimensions, Pressable, ScrollView, View } from 'react-native';
import { useAppAssets } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styles } from './styles';
import { Props } from './types';
import { useState } from 'react';
import RenderHTML from 'react-native-render-html';
import FastImage from 'react-native-fast-image';

const FcUgcGuidelinesWrapper = ({
  showHeader = true,
  onHeaderButtonPress,
  onProceed,
  screen,
  forTncAccept = false,
}: Props) => {
  const htmlstring = `
<p>As a <span class="black-text">Featured Creator</span> on Schmooze, you are eligible for Featured Creator perks. These terms & conditions are to familiarise you with the details and limitations that you need to be aware of as part of your role.</p>
<span style="display: block; height: 16px;"></span>
<li>
    <div class="list-item">
      <span class="list-number">1.</span>
      <span class="list-text">Expectations from Creators</span>
    </div>
    <ul>
      <li>a. Adhere to Schmooze’s Content Guidelines, refer to these in more options in “Your memes” page.</li>
      <li>b. Only upload content created by yourself.</li>
      <li>c. Achieve monthly targets to be eligible for some of the Featured Creator perks in the next month - Upload minimum  of 5 memes every week and 30 memes every month.</li>
    </ul>
  </li>
  <li>
    <div class="list-item">
      <span class="list-number">2.</span>
      <span class="list-text">Creator Badge</span>
    </div>
    <p>- It is added to your profile once you get Creator access. Anyone who matches with you will be able to see that you are a Featured Creator at Schmooze. The badge will also be visible on memes uploaded by you, with your creator handle.</p>
  </li>
  <li>
    <div class="list-item">
      <span class="list-number">3.</span>
      <span class="list-text">Link to your public page</span>
    </div>
    <p> on Instagram or X (formerly twitter) - As part of your onboarding as a Featured Creator, we will confirm page link to be connected with your Schmooze creator handle. Users will see the link to your public page when they click on the source of the meme - this will be accessible through the Meme screen, Meme options, Bookmarks, and when users click the creator badge on your profile.</p>
  </li>
  <li>
    <div class="list-item">
      <span class="list-number">4.</span>
      <span class="list-text">Schmooze Premium Subscription for Lifetime</span>
    </div>
    <p> - Schmooze Premium Subscription for 1-month will be credited to you every month, if you have met your upload targets the previous month. If you have missed on achieving them, you will not have access to the FREE Monthly Subscription.</p>
  </li>
  <li>
    <div class="list-item">
      <span class="list-number">5.</span>
      <span class="list-text">Top Creators Leaderboard</span>
    </div>
    <p> - Creators will be scored based on the engagement on your memes i.e., likes, shares, and bookmarks from users. Quantity of memes will not asymmetrically affect Creator score as it is based on engagement than number of posts. Leaderboard scores & ranks are tracked monthly.</p>
  </li>
  <li>
    <div class="list-item">
      <span class="list-number">6.</span>
      <span class="list-text">Cash reward for Top 3 creators</span>
    </div>
    <p> -  This will be based on your rank in the Monthly Creator Leaderboard. Only top 3 creators will be eligible for this perk, finalised early in the next month and the rewards will be disbursed after that in the same month. </p>
  </li>
  <li>
    <div class="list-item">
      <span class="list-number">7.</span>
      <span class="list-text">Top #1 Creator feature on Schmooze’s Official Instagram Page</span>
    </div>
    <p> - The top ranked creator in the leaderboard will be featured on Schmooze’s official Instagram page in the next month.</p>
  </li>
  <li>
    <div class="list-item">
      <span class="list-number">8.</span>
      <span class="list-text">3 Monthly Subscriptions to gift to your followers</span>
    </div>
    <p> - Coupon codes will be provided to you for distributing to your followers, who need to be picked through an engagement activity on your public page. The details of this perk will be aligned with the creator by the Schmooze Team, to ensure alignment with our brand.</p>
    `;

  //   const html2 = `<p>Featured Creators on Schmooze need to adhere to these Content Guidelines to continue having access to Featured Creator features and be eligible for Featured Creator perks.</p>
  // <p>Content uploaded to Schmooze should meet the following conditions -</p>
  // <ol>
  //   <li><strong>Be funny or feel-good.</strong> Schmooze’s intent is to connect people based on humor, hence this is mandatory.</li>
  //   <li><strong>Be female user-friendly.</strong> Strictly avoid content demeaning women or promoting an anti-women view. Our goal is to create the right vibe for healthy & happy relationships.</li>
  //   <li><strong>No hate speech, hate symbols, or violent content.</strong></li>
  //   <li><strong>NSFW content is allowed,</strong> but strictly avoid graphic imagery and descriptions. Even NSFW content needs to be funny and not just descriptive of sex or sexual behavior.</li>
  //   <li><strong>No targeting or demeaning.</strong> Avoid content that insults or discriminates based on gender, religion, political affiliation, caste, or place of origin.</li>
  //   <li><strong>Avoid extremely dark or disturbing themes.</strong> Mentions of suicide, rape or sexual abuse, self-harm, pedophilia, necrophilia, physical abuse, or similar themes are strictly prohibited.</li>
  //   <li><strong>Do not reference individuals under 18,</strong> public personalities or otherwise, in a romantic or sexual context.</li>
  //   <li><strong>No gambling promos.</strong> Betting apps or brands should not be promoted.</li>
  //   <li><strong>Memes need to be tagged with topics & other tags when uploading.</strong> Add relevant tags only. If you add unrelated tags expecting to get good reach, the opposite will happen as they will have low engagement when shown to the wrong users.</li>
  // </ol>
  // <p><strong>Failure to follow these guidelines</strong> can result in a ban from uploading content to Schmooze and disqualify a Featured Creator from upcoming benefits or perks.</p>
  // `;
  const [isCheckboxSelected, setIsCheckboxSelected] = useState(false);
  const title = forTncAccept ? 'Continue' : 'Ok, got it';

  // const { data } = useFetchInitData({
  //   select: (data) => data.ugcTermsAndConditions,
  // });
  const { data: gif } = useAppAssets({
    select: (data) => data.gifs['moderation'],
  });
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

  const selectedStyles = {
    borderColor: isCheckboxSelected
      ? colors.common.transparent
      : colors.typography.tDisabled,
    borderWidth: isCheckboxSelected ? 0 : dimensions[1] / 2,
    backgroundColor: isCheckboxSelected
      ? colors.primary.yaleBlue
      : colors.common.white,
  };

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
          <View style={styles.listHeaderComponent}>
            <Show
              when={screen === 'tnc'}
              fallback={
                <FastImage
                  resizeMode="contain"
                  source={{ uri: gif }}
                  style={styles.image}
                />
              }
            >
              <FastImage
                resizeMode="contain"
                source={require('@images/UGCFlow/TnCBadge.webp')}
                style={styles.image}
              />
            </Show>
            <StyledText style={styles.headerText} variant="h3">
              {screen === 'tnc'
                ? 'Terms & Conditions'
                : 'Schmooze’s Content Guidelines'}
            </StyledText>
          </View>
          <ScrollView
            // bounces={false}
            showsVerticalScrollIndicator={false}
            style={{
              marginBottom: screen === 'tnc' ? 50 : 0,
            }}
          >
            <RenderHTML
              baseStyle={{ color: colors.typography.onyx }}
              contentWidth={Dimensions.get('screen').width}
              systemFonts={[GTMaruFont.Medium]}
              source={{
                html: htmlstring,
              }}
              tagsStyles={{
                p: styles.faqText,
                ol: { paddingLeft: 16 },
                li: {
                  fontFamily: GTMaruFont.Medium,
                  marginBottom: 10,
                },
                span: {
                  color: colors.typography.vampireBlack,
                  fontWeight: 'bold',
                },
              }}
            />
          </ScrollView>
          <Show when={screen === 'tnc'}>
            <View style={{ flexDirection: 'row', gap: 8, bottom: 40 }}>
              <Pressable
                style={[styles.checkBoxWrap, selectedStyles]}
                onPress={() => {
                  setIsCheckboxSelected(!isCheckboxSelected);
                }}
              >
                <Show when={isCheckboxSelected}>
                  {<TickIcon color={colors.common.white} />}
                </Show>
              </Pressable>
              <StyledText variant="b1-m">
                I have read the content guidelines
              </StyledText>
            </View>
          </Show>
        </View>
        <View style={styles.buttonWrapper}>
          <BaseButton
            isDisabled={!isCheckboxSelected}
            label={title}
            onPress={onProceed}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default FcUgcGuidelinesWrapper;
