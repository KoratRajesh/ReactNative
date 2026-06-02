import { ICON_MAP } from '@foundation';
import { PurchasableGroupTypes } from '@types';
import { PremiumItem, NudgeProductItem } from '../../types';

/*export const reorderWithPremiumPriority = (
  products: PremiumItem[],
  hasBalance: Partial<Record<PurchasableGroupTypes, boolean>>
) => {
  const subscription = products.find((p) => p.key === 'SUBSCRIPTION');
  const others = products.filter((p) => p.key !== 'SUBSCRIPTION');
  const reorderedOthers = others.sort((a, b) => {
    const aHas = hasBalance[a.key] ?? false;
    const bHas = hasBalance[b.key] ?? false;
    return Number(aHas) - Number(bHas);
  });
  if (!hasBalance['SUBSCRIPTION'] && subscription) {
    return [subscription, ...reorderedOthers];
  }
  return [...reorderedOthers, ...(subscription ? [subscription] : [])];
};*/

export const reorderByBalance = (
  products: PremiumItem[],
  hasBalance: Partial<Record<PurchasableGroupTypes, boolean>>
) =>
  [...products].sort((a, b) => {
    const aHas = hasBalance[a.key] ?? false;
    const bHas = hasBalance[b.key] ?? false;
    return Number(aHas) - Number(bHas);
  });

export const getMaleList = ({
  isFreeMemeExhausted,
  isMoreThan7Days,
  hasBalance,
  isPokeProfilesAvailable,
  isShortcutAvailable,
  isOfferActive,
  // isAiProfileAvailable,
  userMedia,
}: {
  isFreeMemeExhausted: boolean;
  isMoreThan7Days: boolean;
  hasBalance: Partial<Record<PurchasableGroupTypes, boolean>>;
  isPokeProfilesAvailable: boolean;
  isShortcutAvailable: boolean;
  isOfferActive: boolean;
  userMedia: string;
  isAiProfileAvailable: boolean;
}): NudgeProductItem[] => {
  const list: NudgeProductItem[] = [];

  const premiumBucket: NudgeProductItem = {
    title: 'wanna impress? Do it with your opening move.',
    products: reorderByBalance(
      [
        {
          key: 'COMPLIMENT',
          title: 'Compliments',
          icon: ICON_MAP['COMPLIMENT'],
        },
        { key: 'SUPERLIKE', title: 'Supervibes', icon: ICON_MAP['SUPERLIKE'] },
      ],
      hasBalance
    ),
    discountAvailable: false,
  };

  const rocketPackage: NudgeProductItem = {
    title: 'Get top profiles + Boosted in their list = More matches',
    products: [
      {
        key: 'CMB__SCP_BSP',
        title: 'Rocket package',
        images: [ICON_MAP['SHORTCUT_PROFILE'], ICON_MAP['BOOST_PROFILE']],
      },
    ],
    comboTag: 'COMBO',
    discountAvailable: false,
    isCombo: true,
  };

  if (!isMoreThan7Days && isShortcutAvailable) {
    list.push(rocketPackage);
  }

  const firstBucketProducts: PremiumItem[] = [];
  if (isFreeMemeExhausted) {
    firstBucketProducts.push({
      key: 'TWO_X_MEMES',
      title: '2x profile',
      icon: ICON_MAP['TWO_X_MEMES'],
    });
  }
  if (isShortcutAvailable) {
    firstBucketProducts.push({
      key: 'SHORTCUT_PROFILE',
      title: 'Shortcut',
      icon: ICON_MAP['SHORTCUT_PROFILE'],
    });
  }
  if (firstBucketProducts.length > 0) {
    list.push({
      title: 'Want more vibing profiles? Unlock now!',
      products: reorderByBalance(firstBucketProducts, hasBalance),
      discountAvailable: false,
    });
  }

  // if (isAiProfileAvailable) {
  //   list.push({
  //     title: 'Improve your bio & photo with Schmooze AI ',
  //     products: reorderByBalance(
  //       [
  //         {
  //           key: 'AI_PROFILE_ASSISTANT',
  //           title: 'AI for profile',
  //           icon: ICON_MAP['AI_PROFILE_ASSISTANT'],
  //         },
  //       ],
  //       hasBalance
  //     ),
  //     discountAvailable: false,
  //   });
  // }

  if (!isOfferActive) {
    list.push(premiumBucket);
  }

  const secondBucketProducts: PremiumItem[] = [
    {
      key: 'BOOST_PROFILE',
      title: 'Boost',
      images: [{ uri: userMedia }, ICON_MAP['BOOST_PROFILE']],
    },
  ];
  if (isPokeProfilesAvailable) {
    secondBucketProducts.push({
      key: 'POKE',
      title: 'Poke',
      icon: ICON_MAP['POKE'],
    });
  }
  const secondBucket: NudgeProductItem = {
    title: 'Getting ghosted? Make them notice you.',
    products: reorderByBalance(secondBucketProducts, hasBalance),
    discountAvailable: false,
  };

  if (isMoreThan7Days) {
    list.unshift(secondBucket);
    if (isShortcutAvailable) {
      list.unshift(rocketPackage);
    }
  } else {
    list.push(secondBucket);
  }

  if (isOfferActive) {
    return [premiumBucket, ...list.filter((s) => s.products.length > 0)];
  }
  return list.filter((s) => s.products.length > 0);
};

export const getFemaleList = ({
  isFreeMemeExhausted,
  hasBalance,
  // isAiProfileAvailable,
  isPokeProfilesAvailable,
  isOfferActive,
  userMedia,
}: {
  isFreeMemeExhausted: boolean;
  hasBalance: Partial<Record<PurchasableGroupTypes, boolean>>;
  isPokeProfilesAvailable: boolean;
  isOfferActive: boolean;
  isAiProfileAvailable: boolean;
  userMedia: string;
}): NudgeProductItem[] => {
  const list: NudgeProductItem[] = [];
  const premiumBucket: NudgeProductItem = {
    title: 'Did he stand out? Impress with your opening move.',
    products: reorderByBalance(
      [
        {
          key: 'COMPLIMENT',
          title: 'Compliments',
          icon: ICON_MAP['COMPLIMENT'],
        },
        { key: 'SUPERLIKE', title: 'Supervibes', icon: ICON_MAP['SUPERLIKE'] },
      ],
      hasBalance
    ),
    discountAvailable: false,
  };
  if (!isOfferActive) {
    list.push(premiumBucket);
  }

  // if (isAiProfileAvailable) {
  //   list.push({
  //     title: 'Stuck on your dating profile? AI’s got you',
  //     products: reorderByBalance(
  //       [
  //         {
  //           key: 'AI_PROFILE_ASSISTANT',
  //           title: 'AI for profile',
  //           icon: ICON_MAP['AI_PROFILE_ASSISTANT'],
  //         },
  //       ],
  //       hasBalance
  //     ),
  //     discountAvailable: false,
  //   });
  // }

  const secondBucketProducts: PremiumItem[] = [
    {
      key: 'BOOST_PROFILE',
      title: 'Boost',
      images: [{ uri: userMedia }, ICON_MAP['BOOST_PROFILE']],
    },
  ];
  if (isPokeProfilesAvailable) {
    secondBucketProducts.push({
      key: 'POKE',
      title: 'Poke',
      icon: ICON_MAP['POKE'],
    });
  }
  const secondBucket: NudgeProductItem = {
    title: 'Your profile deserves the front row.',
    products: reorderByBalance(secondBucketProducts, hasBalance),
    discountAvailable: false,
  };
  list.push(secondBucket);

  if (isFreeMemeExhausted) {
    list.unshift({
      title: 'Want more vibing profiles? Unlock now!',
      products: [
        {
          key: 'TWO_X_MEMES',
          title: '2x profile',
          icon: ICON_MAP['TWO_X_MEMES'],
        },
      ],
      discountAvailable: false,
    });
  }

  if (isOfferActive) {
    return [premiumBucket, ...list.filter((s) => s.products.length > 0)];
  }
  return list.filter((s) => s.products.length > 0);
};
