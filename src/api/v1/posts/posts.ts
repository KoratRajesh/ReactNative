import { fetcher, getHeaders } from '../../utils';

import {
  MemeSwipeableItem,
  PromoSwipeableItem,
  SwipeableItemBase,
} from '@types';
import {
  SwipeableMemesAPIPayload,
  SwipeableMemesAPIRawResponse,
} from './types';

const PATH_PREFIX = '/v1/posts';

/**
 * @description
 * Used to fetch memes to swipe for the user.
 *
 * @endpoint `/v1/posts/fetch`
 */
export const getSwipeableMemes = async ({
  authToken,
  hasVideoMemes = true,
}: SwipeableMemesAPIPayload) => {
  const { data } = await fetcher<SwipeableMemesAPIRawResponse>(
    `${PATH_PREFIX}/fetch?v=${hasVideoMemes}`,
    {
      headers: getHeaders({ authToken }),
    }
  );

  const parsedData = data.map((item) => {
    const commonAttributes = {
      blurhash: item.blur_hash,
      bucket: item.bucket,
      contentUrl: item.content_url,
      id: item.id,
      isLastItem: item.is_last_post,
      shareUrl: item.share_url,
      type: item.type,
    } satisfies SwipeableItemBase;

    if ('is_promo' in item && item.is_promo) {
      const parsedPromoItem: PromoSwipeableItem = {
        ...commonAttributes,
        isPromo: true,
        promoMeta: {
          ctaIcon: item.promo_meta.cta_icon,
          ctaText: item.promo_meta.cta_text,
          ctaUri: item.promo_meta.cta_uri,
        },
      };

      return parsedPromoItem;
    }

    const parsedMemeItem: MemeSwipeableItem = {
      ...commonAttributes,
      isPromo: false,
      hasAudio: 'has_audio' in item && !!item.has_audio,
    };

    return parsedMemeItem;
  });

  return parsedData;
};
