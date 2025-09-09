import type {
  GetAllMatchesAPIPayload,
  GetAllMatchesAPIResponse,
  GetTwoXMemePendingMatchAPIResponse,
  GetPendingMatchAPIResponse,
  GetPendingMatchedPayload,
  GetSchmoozedYouAPIPayload,
  GetSchmoozedYouAPIResponse,
  GetShortcutPendingMatchAPIResponse,
  GetShortcutPendingMatchedPayload,
  MatchRaw,
} from './types';
import { fetcher, getHeaders } from '../../utils';
import { transformMatchList, transformWidgetState } from './utils';

import { transformSchmoozedYouData } from './utils/transformSchmoozedYouData';
import { BasePayload } from '@api/misc/app/types';
import { transformFlowDetailItems } from '@api/v1/products/utils/transformFlowProductsData';

const PATH_PREFIX = '/v4/matches';

const getAllMatches = async ({
  abortSignal,
  authToken,
  appState,
}: GetAllMatchesAPIPayload) => {
  const {
    data: {
      match_widget,
      pending_matches,
      schmoozed_you_matches,
      successful_matches,
      total_schmoozed_you_matches_count,
    },
  } = await fetcher<GetAllMatchesAPIResponse>(
    `${PATH_PREFIX}/all?user_app_state=${appState}`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return {
    matchWidget: transformWidgetState(match_widget),
    pendingMatchList: transformMatchList(pending_matches),
    schmoozedYouMatchList: transformMatchList(schmoozed_you_matches),
    successfulMatchList: transformMatchList(successful_matches),
    totalSchmoozedYouMatchesCount: total_schmoozed_you_matches_count,
  };
};

const getSchmoozedYouMatches = async ({
  abortSignal,
  authToken,
  limit,
  offset,
}: GetSchmoozedYouAPIPayload) => {
  const { data } = await fetcher<GetSchmoozedYouAPIResponse>(
    `${PATH_PREFIX}/schmoozed-you?offset=${offset}&limit=${limit}`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return {
    schmoozedYouMatches: transformSchmoozedYouData(data.schmoozed_you_matches),
    totalCount: data.total_count,
  };
};

const getPendingMatches = async ({
  abortSignal,
  authToken,
}: GetPendingMatchedPayload) => {
  const { data } = await fetcher<GetPendingMatchAPIResponse>(
    `${PATH_PREFIX}/pending-match`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return {
    matchWidget: transformWidgetState(data.match_widget),
    pendingMatchList: transformMatchList(data.pending_matches),
    schmoozedYouList: transformMatchList(data.schmoozed_you_matches),
    matchEquation: data.match_equation,
  };
};

const getTwoXMemePendingMatches = async ({
  abortSignal,
  authToken,
}: GetPendingMatchedPayload) => {
  const { data } = await fetcher<GetTwoXMemePendingMatchAPIResponse>(
    `${PATH_PREFIX}/pending-match/meme-exhaustion`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return {
    matchWidget: transformWidgetState(data.match_widget),
    pendingMatchList: transformMatchList(data.pending_matches),
    matchEquation: data.match_equation,
  };
};

const getShortcutPendingMatches = async ({
  abortSignal,
  authToken,
  offset,
  limit = 50,
}: GetShortcutPendingMatchedPayload) => {
  const params = new URLSearchParams({
    limit: String(limit),
    ...(offset && { offset: String(offset) }),
  });
  const url = `${PATH_PREFIX}/pending-match/shortcut?${params.toString()}`;
  const { data } = await fetcher<GetShortcutPendingMatchAPIResponse>(url, {
    headers: getHeaders({ authToken }),
    signal: abortSignal,
  });

  return {
    pendingMatchList: transformMatchList(data.pending_matches),
    pendingMatchesTotalCount: data.pending_matches_total_count ?? 0,
    blurredPhotos: data.blurred_photos ?? [],
    isEligibleForShortcutV2: data.is_eligible_for_shortcut_v2,
    isShortcutMatchAvailable: data.is_shortcut_match_available,
    isShortcutMinPostsInteracted: data.is_shortcut_min_posts_interacted,
    canScheduleReminder: data.can_schedule_reminder,
    shortcutScreen: data.shortcut_screen
      ? transformFlowDetailItems(data.shortcut_screen)
      : undefined,
    gratificationMeta:
      data.gratification_meta?.map((meta) => ({
        profilePhoto: meta.profile_photo,
      })) ?? [],
  };
};

const sendShortcutsNotifyMe = async ({ authToken }: BasePayload) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/pending-match/shortcut/notify-me`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  return success;
};
const getPokeProfiles = async()=>{
  try{
    
  
  const { data } = await fetcher<{data: MatchRaw[]}>(
    `/v1/matches/poke/suggestions`,
    {
      method: 'GET',
    }
  );
 return transformMatchList(data)
}catch(err){
//   return transformMatchList(testData.data)
  throw new Error(err)
}
}
const sendPoke = async ({otherUserId, pokeNote, isHidden}:{otherUserId: number, pokeNote?: string,isHidden?:boolean})=>{
    const { success } = await fetcher<{success: boolean}>(
        `/v1/matches/poke`,
        {
            method: 'POST',
            body: JSON.stringify({ other_user_id: otherUserId, poke_note: pokeNote, is_hidden: isHidden }),
        }
    );
    return success;
}
export {
  getAllMatches,
  getSchmoozedYouMatches,
  getPendingMatches,
  getTwoXMemePendingMatches,
  getShortcutPendingMatches,
  sendShortcutsNotifyMe,
  getPokeProfiles,
  sendPoke
};

const testData = {
  "success": true,
  "data": [
      {
          "created_at_cache": null,
          "other_user_profile": {
              "user_id": 2649136,
              "bio": "Crazy and wild but soft and understanding ..figure me out ",
              "first_name": "Farah",
              "gender": "Female",
              "dob": "1998-12-12",
              "school": "Deakin university",
              "work": "Enterpreuner",
              "occupational_status": "working",
              "prompt": "My bestie would describe me as",
              "pronouns": [
                  "She/Her"
              ],
              "user_media": [
                  {
                      "user_media_id": 8730176,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_2dc5c5dc-205e-4dc6-b0cf-0726d7c141d1.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_2dc5c5dc-205e-4dc6-b0cf-0726d7c141d1.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 8730177,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_ccbc3325-ee8a-46b1-a597-c29737d2271b.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_ccbc3325-ee8a-46b1-a597-c29737d2271b.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 8730178,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_dcbf06da-4d96-4c6f-a377-89de7650640f.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_dcbf06da-4d96-4c6f-a377-89de7650640f.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 8731129,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_34783f43-fa21-46a7-9fc0-be0b73c0f16a.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_34783f43-fa21-46a7-9fc0-be0b73c0f16a.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 8731174,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_7b123606-6d31-4419-adb9-b5030f47c6cc.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_7b123606-6d31-4419-adb9-b5030f47c6cc.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  }
              ],
              "artists": [
                  {
                      "id": 2635,
                      "external_id": "0oOet2f43PA68X5RxKobEy",
                      "external_source": "SPOTIFY",
                      "title": "Shreya Ghoshal",
                      "name": "Shreya Ghoshal",
                      "thumbnail_url": "https://i.scdn.co/image/99527a403df6830f9cdf76d19220dbdb56254516",
                      "type": "artists"
                  },
                  {
                      "id": 6710,
                      "external_id": "1wRPtKGflJrBx9BmLsSwlU",
                      "external_source": "SPOTIFY",
                      "title": "Pritam",
                      "name": "Pritam",
                      "thumbnail_url": "https://i.scdn.co/image/ab676161000051749966790d6abff677d3979eb6",
                      "type": "artists"
                  }
              ],
              "watchlist": [
                  {
                      "id": 7108,
                      "external_id": 79464,
                      "external_source": "TMDB",
                      "title": "Rockstar",
                      "name": "Rockstar",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/ujbsLMrUKtlPdjBdXtGqrjEhD3r.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 1032,
                      "external_id": 61202,
                      "external_source": "TMDB",
                      "title": "Zindagi Na Milegi Dobara",
                      "name": "Zindagi Na Milegi Dobara",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/hKO9O715wYxjkQSEv47giCYcyO8.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 59,
                      "external_id": 1668,
                      "external_source": "TMDB",
                      "title": "Friends",
                      "name": "Friends",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/f496cm9enuEsZkSPzCwnTESEK5s.jpg",
                      "type": "tv_shows"
                  }
              ],
              "memes": [],
              "ugc_user_data": {
                  "right_swipes": "0",
                  "badge_url": "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/ugc-nc-badge.png",
                  "live_memes": "0",
                  "total_memes": "0",
                  "handle_name": "",
                  "state": "NO_UGC_MEME_UPLOADED",
                  "type": "UGC_NORMAL_CREATOR",
                  "profile_ugc_memes": {
                      "total_count": 0,
                      "items": []
                  }
              },
              "is_profile_verified": false,
              "verification_state": "NA",
              "profile_completion_percentage": 85,
              "bio_prompt_responses": [
                  {
                      "prompt": "My bestie would describe me as",
                      "response": "Crazy and wild but soft and understanding ..figure me out "
                  },
                  {
                      "prompt": "My go-to midnight snack",
                      "response": "Nutella.. no doubt about it."
                  }
              ],
              "languages": [
                  "English",
                  "Tamil",
                  "Punjabi",
                  "Urdu",
                  "Hindi"
              ],
              "religious_belief": "Atheist",
              "smoking_habit": "Never",
              "drinking_habit": "Socially",
              "height": "5' 8\"",
              "hometown": "Hyderabad, AP, IN",
              "dating_intentions": "Go with the flow",
              "is_popular_profile": false,
              "nudge_to_verify": false,
              "popular_profile_meta": null,
              "compliment_buy_drop_off_nudge_meta": null,
              "activity_status": null,
              "user_meme_insights": [
                  {
                      "graphic": "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/G42.png",
                      "gradient": [
                          "#543C38",
                          "#2A3B56"
                      ],
                      "pattern": "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/insights/P6.png",
                      "id": 3854885,
                      "insight_text": "You're the one who goes gaga over cute animal videos and memes. Your phone gallery is probably full of adorable puppies and kittens. Animal lovers unite!",
                      "highlight_words": [
                          "animal videos",
                          "Animal"
                      ],
                      "profile_position": 0,
                      "status": "RELATABLE",
                      "share_url": null,
                      "created_at": 1747322568,
                      "is_mothers_day_insight": false,
                      "prompt_id": null
                  }
              ],
              "likeability_percentage": 70,
              "match_action_on_user_count": 4481
          },
          "match_details": {
              "match_id": 258489136,
              "chatroom_id": "6f3161e2-2808-4503-b868-eee0088ee007",
              "other_user_id": 2649136,
              "other_user_status": null,
              "other_user_meta": null,
              "humor_match_percentage": 77.83,
              "distance": 1.0,
              "location_text": "Bengaluru, Karnataka",
              "is_bff_match": false
          },
          "match_compatibility": {
              "pov": [
                  {
                      "post_id": 345746,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18046996586180428.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18046996586180428.jpg",
                      "content_blurhash": "9PIg_#_N",
                      "prompt": "You two could quote The Office all day long",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You two could quote The Office all day long",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 316019,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17904147335965087.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17904147335965087.jpg",
                      "content_blurhash": "94Dvfx~q",
                      "prompt": "You both could host a pretty legendary happy hour.",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You both could host a pretty legendary happy hour.",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 316397,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18301481380205814.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18301481380205814.jpg",
                      "content_blurhash": "9EKK=,_4",
                      "prompt": "Your dog-loving hearts just synced.",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "Your dog-loving hearts just synced.",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  }
              ],
              "show_card": true,
              "new_flow": false,
              "version": 2
          },
          "match_user_actions": {
              "compliments": [],
              "is_superliked": false,
              "action_by_user_id": 2346470
          }
      },
      {
          "created_at_cache": null,
          "other_user_profile": {
              "user_id": 3033515,
              "bio": null,
              "first_name": "R",
              "gender": "Female",
              "dob": "2000-06-10",
              "school": "",
              "work": "",
              "occupational_status": "working",
              "prompt": null,
              "pronouns": [],
              "user_media": [
                  {
                      "user_media_id": 10161693,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_0560589f-8c41-4376-af0b-c34b85ee8f41.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_0560589f-8c41-4376-af0b-c34b85ee8f41.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 10154459,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_341c956f-64ee-470d-8e58-04d5e4b8d00b.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_341c956f-64ee-470d-8e58-04d5e4b8d00b.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  }
              ],
              "artists": [
                  {
                      "id": 7,
                      "external_id": "3Nrfpe0tUJi4K4DXYWgMUX",
                      "external_source": "SPOTIFY",
                      "title": "BTS",
                      "name": "BTS",
                      "thumbnail_url": "https://i.scdn.co/image/ab676161000051740dd1c51e1a96d5300f730db4",
                      "type": "artists"
                  },
                  {
                      "id": 1800,
                      "external_id": "1dVygo6tRFXC8CSWURQJq2",
                      "external_source": "SPOTIFY",
                      "title": "Sonu Nigam",
                      "name": "Sonu Nigam",
                      "thumbnail_url": "https://i.scdn.co/image/f6105885dc1a117cad0b8ce508d1b233bf4319ca",
                      "type": "artists"
                  },
                  {
                      "id": 116,
                      "external_id": "06HL4z0CvFAxyc27GXpf02",
                      "external_source": "SPOTIFY",
                      "title": "Taylor Swift",
                      "name": "Taylor Swift",
                      "thumbnail_url": "https://i.scdn.co/image/ca417f738fca37ef08447d45f9c32e2650f48a86",
                      "type": "artists"
                  }
              ],
              "watchlist": [
                  {
                      "id": 624,
                      "external_id": 466282,
                      "external_source": "TMDB",
                      "title": "To All the Boys I've Loved Before",
                      "name": "To All the Boys I've Loved Before",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/hKHZhUbIyUAjcSrqJThFGYIR6kI.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 59,
                      "external_id": 1668,
                      "external_source": "TMDB",
                      "title": "Friends",
                      "name": "Friends",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/f496cm9enuEsZkSPzCwnTESEK5s.jpg",
                      "type": "tv_shows"
                  },
                  {
                      "id": 168,
                      "external_id": 94796,
                      "external_source": "TMDB",
                      "title": "Crash Landing on You",
                      "name": "Crash Landing on You",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/bXo9sDqMmo4dEOPSPLR7sdYPTvz.jpg",
                      "type": "tv_shows"
                  }
              ],
              "memes": [],
              "ugc_user_data": {
                  "right_swipes": "0",
                  "badge_url": "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/ugc-nc-badge.png",
                  "live_memes": "0",
                  "total_memes": "0",
                  "handle_name": "",
                  "state": "NO_UGC_MEME_UPLOADED",
                  "type": "UGC_NORMAL_CREATOR",
                  "profile_ugc_memes": {
                      "total_count": 0,
                      "items": []
                  }
              },
              "is_profile_verified": false,
              "verification_state": "NA",
              "profile_completion_percentage": 50,
              "bio_prompt_responses": [],
              "languages": [
                  "English",
                  "Hindi"
              ],
              "religious_belief": null,
              "smoking_habit": "Never",
              "drinking_habit": "Rarely",
              "height": "5' 4\"",
              "hometown": null,
              "dating_intentions": "Go with the flow",
              "is_popular_profile": false,
              "nudge_to_verify": false,
              "popular_profile_meta": null,
              "compliment_buy_drop_off_nudge_meta": null,
              "activity_status": null,
              "user_meme_insights": [],
              "likeability_percentage": 73,
              "match_action_on_user_count": 763
          },
          "match_details": {
              "match_id": 267559505,
              "chatroom_id": "a62602e2-de39-4927-b357-86b86fabd553",
              "other_user_id": 3033515,
              "other_user_status": null,
              "other_user_meta": null,
              "humor_match_percentage": 81.23,
              "distance": 5.0,
              "location_text": "Bengaluru, Karnataka",
              "is_bff_match": false
          },
          "match_compatibility": {
              "pov": [
                  {
                      "post_id": 344291,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18481522744050656.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18481522744050656.jpg",
                      "content_blurhash": "9CB:Z{~V",
                      "prompt": "Cat cuddles? 100% your vibe.",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "Cat cuddles? 100% your vibe.",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 343097,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18050692471921542.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18050692471921542.jpg",
                      "content_blurhash": "9nK-d.~q",
                      "prompt": "Food can fix anything for you two!",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "Food can fix anything for you two!",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 345775,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18128888887396769.webp",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18128888887396769.webp",
                      "content_blurhash": "9FLqz,_4",
                      "prompt": "You both would love binge-watching MCU films!",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You both would love binge-watching MCU films!",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  }
              ],
              "show_card": true,
              "new_flow": false,
              "version": 2
          },
          "match_user_actions": {
              "compliments": [],
              "is_superliked": false,
              "action_by_user_id": 2346470
          }
      },
      {
          "created_at_cache": null,
          "other_user_profile": {
              "user_id": 3057761,
              "bio": null,
              "first_name": "M",
              "gender": "Female",
              "dob": "2003-11-19",
              "school": "",
              "work": "",
              "occupational_status": "studying",
              "prompt": null,
              "pronouns": [],
              "user_media": [
                  {
                      "user_media_id": 10571642,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_1b21db3e-164f-4261-9a3a-e2bc99f15d8d.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_1b21db3e-164f-4261-9a3a-e2bc99f15d8d.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  }
              ],
              "artists": [],
              "watchlist": [],
              "memes": [],
              "ugc_user_data": {
                  "right_swipes": "0",
                  "badge_url": "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/ugc-nc-badge.png",
                  "live_memes": "0",
                  "total_memes": "0",
                  "handle_name": "",
                  "state": "NO_UGC_MEME_UPLOADED",
                  "type": "UGC_NORMAL_CREATOR",
                  "profile_ugc_memes": {
                      "total_count": 0,
                      "items": []
                  }
              },
              "is_profile_verified": false,
              "verification_state": "NA",
              "profile_completion_percentage": 20,
              "bio_prompt_responses": [],
              "languages": [
                  "Kannada",
                  "English"
              ],
              "religious_belief": "Spiritual",
              "smoking_habit": "Never",
              "drinking_habit": null,
              "height": null,
              "hometown": null,
              "dating_intentions": "Short-term relationship",
              "is_popular_profile": false,
              "nudge_to_verify": false,
              "popular_profile_meta": null,
              "compliment_buy_drop_off_nudge_meta": null,
              "activity_status": null,
              "user_meme_insights": [],
              "likeability_percentage": 68,
              "match_action_on_user_count": 599
          },
          "match_details": {
              "match_id": 258322141,
              "chatroom_id": "0b592e4c-cc4f-4960-b478-589d115fed93",
              "other_user_id": 3057761,
              "other_user_status": null,
              "other_user_meta": null,
              "humor_match_percentage": 77.48,
              "distance": 5.0,
              "location_text": "Bengaluru, Karnataka",
              "is_bff_match": false
          },
          "match_compatibility": {
              "pov": [
                  {
                      "post_id": 327201,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18071157163189089.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18071157163189089.jpg",
                      "content_blurhash": "9SJa+Y~X",
                      "prompt": "You two could quote The Office all day long",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "FALLBACK_USER_1_LIKED_CMN_POV_FALSE",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You two could quote The Office all day long",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  }
              ],
              "show_card": true,
              "new_flow": false,
              "version": 2
          },
          "match_user_actions": {
              "compliments": [],
              "is_superliked": false,
              "action_by_user_id": 2346470
          }
      },
      {
          "created_at_cache": null,
          "other_user_profile": {
              "user_id": 2999110,
              "bio": "I conjure up magic decks, sweet-talk strangers with interests, and make things happen without anyone knowing how.",
              "first_name": "P",
              "gender": "Female",
              "dob": "2001-04-11",
              "school": "",
              "work": "Founders office",
              "occupational_status": "working",
              "prompt": "Guess my job from this lame description",
              "pronouns": [],
              "user_media": [
                  {
                      "user_media_id": 10032378,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_297d1063-b5c6-499c-95d3-7dba1d95f920.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_297d1063-b5c6-499c-95d3-7dba1d95f920.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 10032377,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_8be1ae51-ed66-4560-aae0-8c22accb2ba6.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_8be1ae51-ed66-4560-aae0-8c22accb2ba6.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 10032379,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_ea14a401-6d64-4768-9d25-be5205c63097.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_ea14a401-6d64-4768-9d25-be5205c63097.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 10032380,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_ff043658-33c1-4a44-bc07-aabf79944a09.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_ff043658-33c1-4a44-bc07-aabf79944a09.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 10032381,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_dc44ee9d-cc8e-4969-8208-a688ca886349.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_dc44ee9d-cc8e-4969-8208-a688ca886349.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  }
              ],
              "artists": [
                  {
                      "id": 2635,
                      "external_id": "0oOet2f43PA68X5RxKobEy",
                      "external_source": "SPOTIFY",
                      "title": "Shreya Ghoshal",
                      "name": "Shreya Ghoshal",
                      "thumbnail_url": "https://i.scdn.co/image/99527a403df6830f9cdf76d19220dbdb56254516",
                      "type": "artists"
                  },
                  {
                      "id": 12285,
                      "external_id": "0L5GV6LN8SWWUWIdBbTLTZ",
                      "external_source": "SPOTIFY",
                      "title": "Shankar-Ehsaan-Loy",
                      "name": "Shankar-Ehsaan-Loy",
                      "thumbnail_url": "https://i.scdn.co/image/ab676161000051743db0499a689aa9b4a47ebba3",
                      "type": "artists"
                  },
                  {
                      "id": 6710,
                      "external_id": "1wRPtKGflJrBx9BmLsSwlU",
                      "external_source": "SPOTIFY",
                      "title": "Pritam",
                      "name": "Pritam",
                      "thumbnail_url": "https://i.scdn.co/image/ab676161000051749966790d6abff677d3979eb6",
                      "type": "artists"
                  }
              ],
              "watchlist": [
                  {
                      "id": 1032,
                      "external_id": 61202,
                      "external_source": "TMDB",
                      "title": "Zindagi Na Milegi Dobara",
                      "name": "Zindagi Na Milegi Dobara",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/hKO9O715wYxjkQSEv47giCYcyO8.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 1971,
                      "external_id": 339274,
                      "external_source": "TMDB",
                      "title": "Tamasha",
                      "name": "Tamasha",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/8Ktf15qGVFYQ6CdBtBgCDM96UMC.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 1492,
                      "external_id": 11807,
                      "external_source": "TMDB",
                      "title": "Jab We Met",
                      "name": "Jab We Met",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/reEzvhfp85DTapHSPRzBULCXUuz.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 4523,
                      "external_id": 99966,
                      "external_source": "TMDB",
                      "title": "All of Us Are Dead",
                      "name": "All of Us Are Dead",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/z4IP8ZiKctB5U9brfKHYujYBUTD.jpg",
                      "type": "tv_shows"
                  }
              ],
              "memes": [],
              "ugc_user_data": {
                  "right_swipes": "0",
                  "badge_url": "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/ugc-nc-badge.png",
                  "live_memes": "0",
                  "total_memes": "0",
                  "handle_name": "",
                  "state": "NO_UGC_MEME_UPLOADED",
                  "type": "UGC_NORMAL_CREATOR",
                  "profile_ugc_memes": {
                      "total_count": 0,
                      "items": []
                  }
              },
              "is_profile_verified": true,
              "verification_state": "VERIFIED",
              "profile_completion_percentage": 100,
              "bio_prompt_responses": [
                  {
                      "prompt": "Guess my job from this lame description",
                      "response": "I conjure up magic decks, sweet-talk strangers with interests, and make things happen without anyone knowing how."
                  },
                  {
                      "prompt": "Bio",
                      "response": "Real connections only, no \"just friends\" loopholes here 🙅‍♂️"
                  }
              ],
              "languages": [
                  "English",
                  "Hindi",
                  "Marathi"
              ],
              "religious_belief": "Other",
              "smoking_habit": "Rarely",
              "drinking_habit": "Rarely",
              "height": "5' 3\"",
              "hometown": "Mumbai, MH, IN",
              "dating_intentions": "Go with the flow",
              "is_popular_profile": false,
              "nudge_to_verify": false,
              "popular_profile_meta": null,
              "compliment_buy_drop_off_nudge_meta": null,
              "activity_status": null,
              "user_meme_insights": [],
              "likeability_percentage": 77,
              "match_action_on_user_count": 821
          },
          "match_details": {
              "match_id": 258321986,
              "chatroom_id": "b1a1dbf2-ff33-4a3f-b7dc-a0e2fbaf326e",
              "other_user_id": 2999110,
              "other_user_status": null,
              "other_user_meta": null,
              "humor_match_percentage": 81.45,
              "distance": 5.0,
              "location_text": "Bengaluru, Karnataka",
              "is_bff_match": false
          },
          "match_compatibility": {
              "pov": [
                  {
                      "post_id": 345746,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18046996586180428.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18046996586180428.jpg",
                      "content_blurhash": "9PIg_#_N",
                      "prompt": "You both get the jokes from The Office",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You both get the jokes from The Office",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 345767,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18353294719123226.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18353294719123226.jpg",
                      "content_blurhash": "9_MaYI01",
                      "prompt": "No need to explain - anime is the language you both speak",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "No need to explain - anime is the language you both speak",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 335284,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18068386717775217.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18068386717775217.jpg",
                      "content_blurhash": "9dPGQ$_N",
                      "prompt": "Exploring food spots would be fun for you two",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "Exploring food spots would be fun for you two",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  }
              ],
              "show_card": true,
              "new_flow": false,
              "version": 2
          },
          "match_user_actions": {
              "compliments": [],
              "is_superliked": false,
              "action_by_user_id": 2346470
          }
      },
      {
          "created_at_cache": null,
          "other_user_profile": {
              "user_id": 2857969,
              "bio": "If i ever make you laugh with a meme or a joke, you’re already halfway there!",
              "first_name": "V",
              "gender": "Female",
              "dob": "2003-04-09",
              "school": "St. Joseph’s college of commerce",
              "work": "",
              "occupational_status": "studying",
              "prompt": "Bio",
              "pronouns": [
                  "She/Her"
              ],
              "user_media": [
                  {
                      "user_media_id": 9480457,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_75db6787-c4e6-4ea3-aba9-6dd13317c56d.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_75db6787-c4e6-4ea3-aba9-6dd13317c56d.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  }
              ],
              "artists": [
                  {
                      "id": 12808,
                      "external_id": "2FPwX3Gh0w4Qr1v3zSTtcT",
                      "external_source": "SPOTIFY",
                      "title": "Papon",
                      "name": "Papon",
                      "thumbnail_url": "https://i.scdn.co/image/ab676161000051740dd274246ecf6019bfac1aef",
                      "type": "artists"
                  },
                  {
                      "id": 7042,
                      "external_id": "7uIbLdzzSEqnX0Pkrb56cR",
                      "external_source": "SPOTIFY",
                      "title": "Yo Yo Honey Singh",
                      "name": "Yo Yo Honey Singh",
                      "thumbnail_url": "https://i.scdn.co/image/ab6761610000517424fd05c80a91ed1a3c092412",
                      "type": "artists"
                  },
                  {
                      "id": 13045,
                      "external_id": "1yzgJmZf5CxtFfGfRFm4Si",
                      "external_source": "SPOTIFY",
                      "title": "Gajendra Verma",
                      "name": "Gajendra Verma",
                      "thumbnail_url": "https://i.scdn.co/image/ab67616100005174932877367ae9e395129b3e9b",
                      "type": "artists"
                  },
                  {
                      "id": 7689,
                      "external_id": "4fEkbug6kZzzJ8eYX6Kbbp",
                      "external_source": "SPOTIFY",
                      "title": "KK",
                      "name": "KK",
                      "thumbnail_url": "https://i.scdn.co/image/ab67616100005174b09a31f853166e721d4d46b2",
                      "type": "artists"
                  }
              ],
              "watchlist": [
                  {
                      "id": 365,
                      "external_id": 117376,
                      "external_source": "TMDB",
                      "title": "Vincenzo",
                      "name": "Vincenzo",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/dvXJgEDQXhL9Ouot2WkBHpQiHGd.jpg",
                      "type": "tv_shows"
                  },
                  {
                      "id": 1970,
                      "external_id": 84105,
                      "external_source": "TMDB",
                      "title": "Mirzapur",
                      "name": "Mirzapur",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/yuwE4sI4HxzAI4Sq2i1ja36kwCT.jpg",
                      "type": "tv_shows"
                  },
                  {
                      "id": 407,
                      "external_id": 82596,
                      "external_source": "TMDB",
                      "title": "Emily in Paris",
                      "name": "Emily in Paris",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/kwMqIYOC4U9eK4NZnmmyD8pDEOi.jpg",
                      "type": "tv_shows"
                  },
                  {
                      "id": 258,
                      "external_id": 91239,
                      "external_source": "TMDB",
                      "title": "Bridgerton",
                      "name": "Bridgerton",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/qaewZKBKmXjb4ZfFBb1LCug6BE8.jpg",
                      "type": "tv_shows"
                  }
              ],
              "memes": [],
              "ugc_user_data": {
                  "right_swipes": "0",
                  "badge_url": "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/ugc-nc-badge.png",
                  "live_memes": "0",
                  "total_memes": "0",
                  "handle_name": "",
                  "state": "NO_UGC_MEME_UPLOADED",
                  "type": "UGC_NORMAL_CREATOR",
                  "profile_ugc_memes": {
                      "total_count": 0,
                      "items": []
                  }
              },
              "is_profile_verified": false,
              "verification_state": "NA",
              "profile_completion_percentage": 65,
              "bio_prompt_responses": [
                  {
                      "prompt": "Bio",
                      "response": "If i ever make you laugh with a meme or a joke, you’re already halfway there!"
                  }
              ],
              "languages": [
                  "English",
                  "Hindi",
                  "Tamil",
                  "Kannada"
              ],
              "religious_belief": null,
              "smoking_habit": "Never",
              "drinking_habit": "Rarely",
              "height": "5' 4\"",
              "hometown": "Ayodhya, UP, IN",
              "dating_intentions": "Go with the flow",
              "is_popular_profile": false,
              "nudge_to_verify": false,
              "popular_profile_meta": null,
              "compliment_buy_drop_off_nudge_meta": null,
              "activity_status": null,
              "user_meme_insights": [],
              "likeability_percentage": 67,
              "match_action_on_user_count": 2689
          },
          "match_details": {
              "match_id": 258073172,
              "chatroom_id": "5bf438be-4226-4401-a2dc-2a553d8838b9",
              "other_user_id": 2857969,
              "other_user_status": null,
              "other_user_meta": null,
              "humor_match_percentage": 79.54,
              "distance": 4.0,
              "location_text": "Bengaluru, Karnataka",
              "is_bff_match": false
          },
          "match_compatibility": {
              "pov": [
                  {
                      "post_id": 345746,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18046996586180428.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18046996586180428.jpg",
                      "content_blurhash": "9PIg_#_N",
                      "prompt": "You both get the jokes from The Office",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You both get the jokes from The Office",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 352613,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18060247864817665.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18060247864817665.jpg",
                      "content_blurhash": "9PGbk%_N",
                      "prompt": "You two are highly likely to get a cat together.",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You two are highly likely to get a cat together.",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  }
              ],
              "show_card": true,
              "new_flow": false,
              "version": 2
          },
          "match_user_actions": {
              "compliments": [],
              "is_superliked": false,
              "action_by_user_id": 2346470
          }
      },
      {
          "created_at_cache": null,
          "other_user_profile": {
              "user_id": 2251599,
              "bio": "Trusting people ✨",
              "first_name": "ramya",
              "gender": "Female",
              "dob": "2003-02-20",
              "school": "",
              "work": "Fresher",
              "occupational_status": "studying",
              "prompt": "I'd be rich if I got paid for",
              "pronouns": [
                  "She/Her"
              ],
              "user_media": [
                  {
                      "user_media_id": 7144672,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_d9eda445-21d8-4851-b922-6d060de5d528.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_d9eda445-21d8-4851-b922-6d060de5d528.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 7144673,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_71042b26-ede7-4fc5-85d0-f9c32b689972.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_71042b26-ede7-4fc5-85d0-f9c32b689972.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 7684219,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_30625194-26f8-48c3-bce1-e7b3dd677c9f.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_30625194-26f8-48c3-bce1-e7b3dd677c9f.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  }
              ],
              "artists": [
                  {
                      "id": 165,
                      "external_id": "4AK6F7OLvEQ5QYCBNiQWHq",
                      "external_source": "SPOTIFY",
                      "title": "One Direction",
                      "name": "One Direction",
                      "thumbnail_url": "https://i.scdn.co/image/289c7f686f5b78ceeb224453cf9a15697a678a79",
                      "type": "artists"
                  },
                  {
                      "id": 248,
                      "external_id": "6VuMaDnrHyPL1p4EHjYLi7",
                      "external_source": "SPOTIFY",
                      "title": "Charlie Puth",
                      "name": "Charlie Puth",
                      "thumbnail_url": "https://i.scdn.co/image/e52c021c37ac542c692bb79e918d38678a576ae8",
                      "type": "artists"
                  }
              ],
              "watchlist": [
                  {
                      "id": 7490,
                      "external_id": 441717,
                      "external_source": "TMDB",
                      "title": "96",
                      "name": "96",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/nrVloCa2hCFOztRF1DZU2jnWIiQ.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 2347,
                      "external_id": 192558,
                      "external_source": "TMDB",
                      "title": "Aashiqui 2",
                      "name": "Aashiqui 2",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/z18DWXBRxn3kz00sIVhC7ZK39Qm.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 4,
                      "external_id": 66732,
                      "external_source": "TMDB",
                      "title": "Stranger Things",
                      "name": "Stranger Things",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/x2LSRK2Cm7MZhjluni1msVJ3wDF.jpg",
                      "type": "tv_shows"
                  },
                  {
                      "id": 51,
                      "external_id": 71446,
                      "external_source": "TMDB",
                      "title": "Money Heist",
                      "name": "Money Heist",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/MoEKaPFHABtA1xKoOteirGaHl1.jpg",
                      "type": "tv_shows"
                  }
              ],
              "memes": [],
              "ugc_user_data": {
                  "right_swipes": "0",
                  "badge_url": "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/ugc-nc-badge.png",
                  "live_memes": "0",
                  "total_memes": "0",
                  "handle_name": "",
                  "state": "NO_UGC_MEME_UPLOADED",
                  "type": "UGC_NORMAL_CREATOR",
                  "profile_ugc_memes": {
                      "total_count": 0,
                      "items": []
                  }
              },
              "is_profile_verified": false,
              "verification_state": "NA",
              "profile_completion_percentage": 80,
              "bio_prompt_responses": [
                  {
                      "prompt": "I'd be rich if I got paid for",
                      "response": "Trusting people ✨"
                  },
                  {
                      "prompt": "I'm delulu about",
                      "response": "Singing guyss ✨"
                  }
              ],
              "languages": [
                  "English",
                  "Tamil"
              ],
              "religious_belief": "Atheist",
              "smoking_habit": "Never",
              "drinking_habit": "Never",
              "height": "5' 0\"",
              "hometown": "Bengaluru, KA, IN",
              "dating_intentions": "Go with the flow",
              "is_popular_profile": false,
              "nudge_to_verify": false,
              "popular_profile_meta": null,
              "compliment_buy_drop_off_nudge_meta": null,
              "activity_status": null,
              "user_meme_insights": [],
              "likeability_percentage": 72,
              "match_action_on_user_count": 2983
          },
          "match_details": {
              "match_id": 256080065,
              "chatroom_id": "36bb1255-a18c-40c1-a56b-17ace732b651",
              "other_user_id": 2251599,
              "other_user_status": null,
              "other_user_meta": null,
              "humor_match_percentage": 80.49,
              "distance": 10.0,
              "location_text": "Bengaluru, Karnataka",
              "is_bff_match": false
          },
          "match_compatibility": {
              "pov": [
                  {
                      "post_id": 345232,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18120929761411835.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18120929761411835.jpg",
                      "content_blurhash": "9.K^]Q_N",
                      "prompt": "You both wouldn’t mind rewatching FRIENDS again.",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You both wouldn’t mind rewatching FRIENDS again.",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 345231,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17997710462677246.heic",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17997710462677246.heic",
                      "content_blurhash": "9NKB8r?w",
                      "prompt": "You’d rather rewatch The Office than socialize during the weekend",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You’d rather rewatch The Office than socialize during the weekend",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 316019,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17904147335965087.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17904147335965087.jpg",
                      "content_blurhash": "94Dvfx~q",
                      "prompt": "You could share laughs over messy bar nights.",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You could share laughs over messy bar nights.",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  }
              ],
              "show_card": true,
              "new_flow": false,
              "version": 2
          },
          "match_user_actions": {
              "compliments": [],
              "is_superliked": false,
              "action_by_user_id": 2346470
          }
      },
      {
          "created_at_cache": null,
          "other_user_profile": {
              "user_id": 2173151,
              "bio": "books and food",
              "first_name": "R",
              "gender": "Female",
              "dob": "2006-03-30",
              "school": "Studying",
              "work": "",
              "occupational_status": "studying",
              "prompt": "Totally wasted my money buying",
              "pronouns": [
                  "She/Her",
                  "They/Them"
              ],
              "user_media": [
                  {
                      "user_media_id": 6925704,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_c7174f43-3d01-4ce0-b31d-e156d99c76f9.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_c7174f43-3d01-4ce0-b31d-e156d99c76f9.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 6764813,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_d3eb6f41-508c-4120-8a5a-a7ece8ce0c68.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_d3eb6f41-508c-4120-8a5a-a7ece8ce0c68.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 6764814,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_83fc6e30-e0ff-4eeb-a5ea-5b00acc862ef.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_83fc6e30-e0ff-4eeb-a5ea-5b00acc862ef.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 6764815,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_a2d0d9eb-99a3-4a2a-82f6-62cf83ff806b.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_a2d0d9eb-99a3-4a2a-82f6-62cf83ff806b.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 6925713,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_946b46cf-32b2-4519-ba31-48f00cde9419.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_946b46cf-32b2-4519-ba31-48f00cde9419.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  }
              ],
              "artists": [
                  {
                      "id": 6710,
                      "external_id": "1wRPtKGflJrBx9BmLsSwlU",
                      "external_source": "SPOTIFY",
                      "title": "Pritam",
                      "name": "Pritam",
                      "thumbnail_url": "https://i.scdn.co/image/ab676161000051749966790d6abff677d3979eb6",
                      "type": "artists"
                  },
                  {
                      "id": 1501,
                      "external_id": "47mIJdHORyRerp4os813jD",
                      "external_source": "SPOTIFY",
                      "title": "League of Legends",
                      "name": "League of Legends",
                      "thumbnail_url": "https://i.scdn.co/image/ab67616100005174a54619b4922140c379dcf4c9",
                      "type": "artists"
                  },
                  {
                      "id": 4873,
                      "external_id": "2q3GG88dVwuQPF4FmySr9I",
                      "external_source": "SPOTIFY",
                      "title": "The Score",
                      "name": "The Score",
                      "thumbnail_url": "https://i.scdn.co/image/ab67616100005174c1fded2a185c54df399fe63a",
                      "type": "artists"
                  },
                  {
                      "id": 3245,
                      "external_id": "3JsHnjpbhX4SnySpvpa9DK",
                      "external_source": "SPOTIFY",
                      "title": "V",
                      "name": "V",
                      "thumbnail_url": "https://i.scdn.co/image/ab67616d00001e0220af30dc4a6011fc11632211",
                      "type": "artists"
                  }
              ],
              "watchlist": [
                  {
                      "id": 1504,
                      "external_id": 185008,
                      "external_source": "TMDB",
                      "title": "Yeh Jawaani Hai Deewani",
                      "name": "Yeh Jawaani Hai Deewani",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/em39H81XLCDgXsI7V4IcBZseEO6.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 9143,
                      "external_id": 443635,
                      "external_source": "TMDB",
                      "title": "DJ: Duvvada Jagannadham",
                      "name": "DJ: Duvvada Jagannadham",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/rLJ3xyM5iFCfXNSbDOkGZ5ms6oX.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 7460,
                      "external_id": 930094,
                      "external_source": "TMDB",
                      "title": "Red, White & Royal Blue",
                      "name": "Red, White & Royal Blue",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/uffOY4W354o9RTRmercFyVvl56Z.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 241,
                      "external_id": 90761,
                      "external_source": "TMDB",
                      "title": "The Untamed",
                      "name": "The Untamed",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/8TZbpPpLQVS2i7P7yUVhrFlFsmW.jpg",
                      "type": "tv_shows"
                  }
              ],
              "memes": [],
              "ugc_user_data": {
                  "right_swipes": "0",
                  "badge_url": "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/ugc-nc-badge.png",
                  "live_memes": "0",
                  "total_memes": "0",
                  "handle_name": "",
                  "state": "NO_UGC_MEME_UPLOADED",
                  "type": "UGC_NORMAL_CREATOR",
                  "profile_ugc_memes": {
                      "total_count": 0,
                      "items": []
                  }
              },
              "is_profile_verified": false,
              "verification_state": "NA",
              "profile_completion_percentage": 90,
              "bio_prompt_responses": [
                  {
                      "prompt": "Totally wasted my money buying",
                      "response": "books and food"
                  },
                  {
                      "prompt": "Bio",
                      "response": "I'm having my exams \n\nBut other than that:\n\nlove cats, listening to songs, coloring, taking photos, watching sunsets, reading books "
                  }
              ],
              "languages": [
                  "Hindi",
                  "English",
                  "Telugu"
              ],
              "religious_belief": "Theist",
              "smoking_habit": "Never",
              "drinking_habit": "Never",
              "height": "5' 5\"",
              "hometown": "Hyderabad, AP, IN",
              "dating_intentions": "Go with the flow",
              "is_popular_profile": false,
              "nudge_to_verify": false,
              "popular_profile_meta": null,
              "compliment_buy_drop_off_nudge_meta": null,
              "activity_status": null,
              "user_meme_insights": [],
              "likeability_percentage": 61,
              "match_action_on_user_count": 3278
          },
          "match_details": {
              "match_id": 243572358,
              "chatroom_id": "b31d10da-81f1-4b3e-94e9-4eff5aa5ff7f",
              "other_user_id": 2173151,
              "other_user_status": null,
              "other_user_meta": null,
              "humor_match_percentage": 76.47,
              "distance": 5.0,
              "location_text": "Bengaluru, Karnataka",
              "is_bff_match": false
          },
          "match_compatibility": {
              "pov": [
                  {
                      "post_id": 317369,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18047022551026288.heic",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18047022551026288.heic",
                      "content_blurhash": "94NwQM4m",
                      "prompt": "You're both part of the Pritchett-Dunphy-Tucker clan... in spirit!",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You're both part of the Pritchett-Dunphy-Tucker clan... in spirit!",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 275145,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17999681423027979.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17999681423027979.jpg",
                      "content_blurhash": "9UIX]m~W",
                      "prompt": "You both know the joy of a good page-turner.",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You both know the joy of a good page-turner.",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 341396,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18034960241185109.heic",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18034960241185109.heic",
                      "content_blurhash": "9GMtQ{9D",
                      "prompt": "You both get why dogs are the best.",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You both get why dogs are the best.",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  }
              ],
              "show_card": true,
              "new_flow": false,
              "version": 2
          },
          "match_user_actions": {
              "compliments": [],
              "is_superliked": false,
              "action_by_user_id": 2346470
          }
      },
      {
          "created_at_cache": null,
          "other_user_profile": {
              "user_id": 2540139,
              "bio": null,
              "first_name": "Bhoomika",
              "gender": "Female",
              "dob": "2006-10-28",
              "school": "Bishops cotton",
              "work": "Nothing",
              "occupational_status": "studying",
              "prompt": null,
              "pronouns": [
                  "She/Her"
              ],
              "user_media": [
                  {
                      "user_media_id": 8321970,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_6ab9cb87-f25d-44a8-acb9-4e8ce0f9bf2c.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_6ab9cb87-f25d-44a8-acb9-4e8ce0f9bf2c.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 8313561,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_81630e5c-eb66-4f97-882b-73da163e4c71.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_81630e5c-eb66-4f97-882b-73da163e4c71.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 8313562,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_c962c093-8f92-47ec-9043-0faa3c22acb5.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_c962c093-8f92-47ec-9043-0faa3c22acb5.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 8313563,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_9426ddfd-bfc6-48eb-99a9-b9e57ab214dd.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_9426ddfd-bfc6-48eb-99a9-b9e57ab214dd.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 8313580,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_7c714f20-4c3a-4ee7-857c-9f26dfecd144.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_7c714f20-4c3a-4ee7-857c-9f26dfecd144.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  }
              ],
              "artists": [
                  {
                      "id": 2635,
                      "external_id": "0oOet2f43PA68X5RxKobEy",
                      "external_source": "SPOTIFY",
                      "title": "Shreya Ghoshal",
                      "name": "Shreya Ghoshal",
                      "thumbnail_url": "https://i.scdn.co/image/99527a403df6830f9cdf76d19220dbdb56254516",
                      "type": "artists"
                  },
                  {
                      "id": 13789,
                      "external_id": "3IX32wm6CoEIYovZ0VcjBJ",
                      "external_source": "SPOTIFY",
                      "title": "Arjun Janya",
                      "name": "Arjun Janya",
                      "thumbnail_url": "https://i.scdn.co/image/ab676161000051746daaa05374075e6e221b659c",
                      "type": "artists"
                  },
                  {
                      "id": 1800,
                      "external_id": "1dVygo6tRFXC8CSWURQJq2",
                      "external_source": "SPOTIFY",
                      "title": "Sonu Nigam",
                      "name": "Sonu Nigam",
                      "thumbnail_url": "https://i.scdn.co/image/f6105885dc1a117cad0b8ce508d1b233bf4319ca",
                      "type": "artists"
                  }
              ],
              "watchlist": [
                  {
                      "id": 204243,
                      "external_id": 521400,
                      "external_source": "TMDB",
                      "title": "Milana",
                      "name": "Milana",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/gw6sfKGRG6vy9OcZDu5HgBUP81o.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 7448,
                      "external_id": 225179,
                      "external_source": "TMDB",
                      "title": "Paramathma",
                      "name": "Paramathma",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/m4yw6MtSDgJGFJY5NA8yeUz5Tx4.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 10225,
                      "external_id": 322173,
                      "external_source": "TMDB",
                      "title": "Mr & Mrs Ramachari",
                      "name": "Mr & Mrs Ramachari",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/5xo3WZsz73cRGpo3xEfKS5qwf1h.jpg",
                      "type": "movies"
                  }
              ],
              "memes": [],
              "ugc_user_data": {
                  "right_swipes": "0",
                  "badge_url": "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/ugc-nc-badge.png",
                  "live_memes": "0",
                  "total_memes": "0",
                  "handle_name": "",
                  "state": "NO_UGC_MEME_UPLOADED",
                  "type": "UGC_NORMAL_CREATOR",
                  "profile_ugc_memes": {
                      "total_count": 0,
                      "items": []
                  }
              },
              "is_profile_verified": false,
              "verification_state": "NA",
              "profile_completion_percentage": 65,
              "bio_prompt_responses": [],
              "languages": [
                  "Kannada",
                  "English",
                  "Marathi"
              ],
              "religious_belief": "Spiritual",
              "smoking_habit": "Never",
              "drinking_habit": "Never",
              "height": "5' 2\"",
              "hometown": null,
              "dating_intentions": "Go with the flow",
              "is_popular_profile": false,
              "nudge_to_verify": false,
              "popular_profile_meta": null,
              "compliment_buy_drop_off_nudge_meta": null,
              "activity_status": null,
              "user_meme_insights": [],
              "likeability_percentage": 62,
              "match_action_on_user_count": 1507
          },
          "match_details": {
              "match_id": 240508131,
              "chatroom_id": "9782e077-1213-4c93-ad9a-9469b7ee3972",
              "other_user_id": 2540139,
              "other_user_status": null,
              "other_user_meta": null,
              "humor_match_percentage": 83.84,
              "distance": 10.0,
              "location_text": "Bengaluru, Karnataka",
              "is_bff_match": false
          },
          "match_compatibility": {
              "pov": [
                  {
                      "post_id": 338177,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18027435287289515.heic",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18027435287289515.heic",
                      "content_blurhash": "9EF5]b.T",
                      "prompt": "You could totally swap anime recs all day",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You could totally swap anime recs all day",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 335013,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17879132679227017.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17879132679227017.jpg",
                      "content_blurhash": "98FO.P9D",
                      "prompt": "You two + The Office = weekend well spent",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You two + The Office = weekend well spent",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 313315,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18070175602554292.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18070175602554292.jpg",
                      "content_blurhash": "9cIE^V~q",
                      "prompt": "Student life memes are a vibe for you both!",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "Student life memes are a vibe for you both!",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  }
              ],
              "show_card": true,
              "new_flow": false,
              "version": 2
          },
          "match_user_actions": {
              "compliments": [],
              "is_superliked": false,
              "action_by_user_id": 2346470
          }
      },
      {
          "created_at_cache": null,
          "other_user_profile": {
              "user_id": 1776877,
              "bio": null,
              "first_name": "Diyachetry",
              "gender": "Female",
              "dob": "2006-07-21",
              "school": "",
              "work": "..",
              "occupational_status": "studying",
              "prompt": null,
              "pronouns": [
                  "She/Her"
              ],
              "user_media": [
                  {
                      "user_media_id": 9445072,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_52a514ce-f562-48ca-8e55-5edadc258865.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_52a514ce-f562-48ca-8e55-5edadc258865.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 5415543,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_ebf9b979-3b88-4519-a488-7672f72c7e9b.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_ebf9b979-3b88-4519-a488-7672f72c7e9b.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 5415571,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_cab1bfcc-7159-49a8-bfb6-5590556e3a1a.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_cab1bfcc-7159-49a8-bfb6-5590556e3a1a.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  }
              ],
              "artists": [
                  {
                      "id": 1827,
                      "external_id": "4YRxDV8wJFPHPTeXepOstw",
                      "external_source": "SPOTIFY",
                      "title": "Arijit Singh",
                      "name": "Arijit Singh",
                      "thumbnail_url": "https://i.scdn.co/image/eb81a98108c42b4332944336a9acc017d8d89dca",
                      "type": "artists"
                  },
                  {
                      "id": 15871,
                      "external_id": "1o3w6uL4JCuQX19stjhf3F",
                      "external_source": "SPOTIFY",
                      "title": "Apurva Tamang",
                      "name": "Apurva Tamang",
                      "thumbnail_url": "https://i.scdn.co/image/ab676161000051742e234c027b537f7f4f2b3e58",
                      "type": "artists"
                  },
                  {
                      "id": 13119,
                      "external_id": "3SWItS4Rx0TeXI1tcc6gbz",
                      "external_source": "SPOTIFY",
                      "title": "Samir Shrestha",
                      "name": "Samir Shrestha",
                      "thumbnail_url": "https://i.scdn.co/image/ab676161000051743ec1defc6a03a700abdd03ff",
                      "type": "artists"
                  },
                  {
                      "id": 116,
                      "external_id": "06HL4z0CvFAxyc27GXpf02",
                      "external_source": "SPOTIFY",
                      "title": "Taylor Swift",
                      "name": "Taylor Swift",
                      "thumbnail_url": "https://i.scdn.co/image/ca417f738fca37ef08447d45f9c32e2650f48a86",
                      "type": "artists"
                  }
              ],
              "watchlist": [
                  {
                      "id": 7175,
                      "external_id": 381418,
                      "external_source": "TMDB",
                      "title": "Sanam Teri Kasam",
                      "name": "Sanam Teri Kasam",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/yx0gPrJqdZei4PX8krLZXmIimSI.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 63,
                      "external_id": 20982,
                      "external_source": "TMDB",
                      "title": "Naruto Shippuden the Movie",
                      "name": "Naruto Shippuden the Movie",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/vDkct38sSFSWJIATlfJw0l3QOIR.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 910,
                      "external_id": 46260,
                      "external_source": "TMDB",
                      "title": "Naruto",
                      "name": "Naruto",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/vauCEnR7CiyBDzRCeElKkCaXIYu.jpg",
                      "type": "tv_shows"
                  },
                  {
                      "id": 147,
                      "external_id": 37854,
                      "external_source": "TMDB",
                      "title": "One Piece",
                      "name": "One Piece",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/wrIy6CiJqBD9393I3AY23iKAFDu.jpg",
                      "type": "tv_shows"
                  }
              ],
              "memes": [],
              "ugc_user_data": {
                  "right_swipes": "0",
                  "badge_url": "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/ugc-nc-badge.png",
                  "live_memes": "0",
                  "total_memes": "0",
                  "handle_name": "",
                  "state": "NO_UGC_MEME_UPLOADED",
                  "type": "UGC_NORMAL_CREATOR",
                  "profile_ugc_memes": {
                      "total_count": 0,
                      "items": []
                  }
              },
              "is_profile_verified": false,
              "verification_state": "NA",
              "profile_completion_percentage": 60,
              "bio_prompt_responses": [],
              "languages": [
                  "English",
                  "Hindi",
                  "Assamese",
                  "Nepali"
              ],
              "religious_belief": null,
              "smoking_habit": "Never",
              "drinking_habit": "Never",
              "height": "5' 2\"",
              "hometown": "Golaghat, AS, IN",
              "dating_intentions": "",
              "is_popular_profile": false,
              "nudge_to_verify": false,
              "popular_profile_meta": null,
              "compliment_buy_drop_off_nudge_meta": null,
              "activity_status": null,
              "user_meme_insights": [],
              "likeability_percentage": 67,
              "match_action_on_user_count": 1823
          },
          "match_details": {
              "match_id": 240066418,
              "chatroom_id": "ec39e95a-f17b-4351-bb3e-4a07ad2d5960",
              "other_user_id": 1776877,
              "other_user_status": null,
              "other_user_meta": null,
              "humor_match_percentage": 77.74,
              "distance": 10.0,
              "location_text": "Bengaluru, Karnataka",
              "is_bff_match": false
          },
          "match_compatibility": {
              "pov": [
                  {
                      "post_id": 275145,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17999681423027979.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17999681423027979.jpg",
                      "content_blurhash": "9UIX]m~W",
                      "prompt": "You're both happy to get lost in a great story.",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You're both happy to get lost in a great story.",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 345232,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18120929761411835.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18120929761411835.jpg",
                      "content_blurhash": "9.K^]Q_N",
                      "prompt": "You’d both enjoy a FRIENDS binge-watching session.",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You’d both enjoy a FRIENDS binge-watching session.",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 337547,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17896628934039215.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17896628934039215.jpg",
                      "content_blurhash": "9rI5MX~q",
                      "prompt": "You two + The Office = weekend well spent",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You two + The Office = weekend well spent",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  }
              ],
              "show_card": true,
              "new_flow": false,
              "version": 2
          },
          "match_user_actions": {
              "compliments": [],
              "is_superliked": false,
              "action_by_user_id": 2346470
          }
      },
      {
          "created_at_cache": null,
          "other_user_profile": {
              "user_id": 1229373,
              "bio": "Since I'm not very active on this app, find me on insta - @Sreejataa ..., hoping to get to know you soon !! 🫂",
              "first_name": "Sreejata",
              "gender": "Female",
              "dob": "2003-05-27",
              "school": "Christ University",
              "work": "",
              "occupational_status": "studying",
              "prompt": "Bio",
              "pronouns": [
                  "She/Her"
              ],
              "user_media": [
                  {
                      "user_media_id": 3392063,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_6c0812d0-6ab2-4896-b984-10ca7347da15.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_6c0812d0-6ab2-4896-b984-10ca7347da15.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 3392065,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_87dd21b7-d104-4eb4-b3be-e4a8b5690c73.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_87dd21b7-d104-4eb4-b3be-e4a8b5690c73.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 3392066,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_a422289b-7230-48f8-943b-c7db8ea812a5.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_a422289b-7230-48f8-943b-c7db8ea812a5.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 3392067,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_8524f355-d342-4e6d-8330-2f0b36108fe0.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_8524f355-d342-4e6d-8330-2f0b36108fe0.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  },
                  {
                      "user_media_id": 7828462,
                      "photo_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_a5c6cdd6-a914-46d1-83b8-b5f10268b2ad.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_a5c6cdd6-a914-46d1-83b8-b5f10268b2ad.jpg",
                      "media_type": "gallery",
                      "content_blurhash": "903lU7[K"
                  }
              ],
              "artists": [
                  {
                      "id": 1827,
                      "external_id": "4YRxDV8wJFPHPTeXepOstw",
                      "external_source": "SPOTIFY",
                      "title": "Arijit Singh",
                      "name": "Arijit Singh",
                      "thumbnail_url": "https://i.scdn.co/image/eb81a98108c42b4332944336a9acc017d8d89dca",
                      "type": "artists"
                  },
                  {
                      "id": 4056,
                      "external_id": "5HcunTidTUrOaf8V0iJcvl",
                      "external_source": "SPOTIFY",
                      "title": "Nusrat Fateh Ali Khan",
                      "name": "Nusrat Fateh Ali Khan",
                      "thumbnail_url": "https://i.scdn.co/image/ab67616100005174458081a2d7e4522d05ce48de",
                      "type": "artists"
                  },
                  {
                      "id": 1,
                      "external_id": "6qqNVTkY8uBg9cP3Jd7DAH",
                      "external_source": "SPOTIFY",
                      "title": "Billie Eilish",
                      "name": "Billie Eilish",
                      "thumbnail_url": "https://i.scdn.co/image/ab67616100005174d8b9980db67272cb4d2c3daf",
                      "type": "artists"
                  },
                  {
                      "id": 89,
                      "external_id": "6eUKZXaKkcviH0Ku9w2n3V",
                      "external_source": "SPOTIFY",
                      "title": "Ed Sheeran",
                      "name": "Ed Sheeran",
                      "thumbnail_url": "https://i.scdn.co/image/ebe13258cf525b7399ea1b34a25d38172b3023a1",
                      "type": "artists"
                  }
              ],
              "watchlist": [
                  {
                      "id": 573,
                      "external_id": 296096,
                      "external_source": "TMDB",
                      "title": "Me Before You",
                      "name": "Me Before You",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/Ia3dzj5LnCj1ZBdlVeJrbKJQxG.jpg",
                      "type": "movies"
                  },
                  {
                      "id": 407,
                      "external_id": 82596,
                      "external_source": "TMDB",
                      "title": "Emily in Paris",
                      "name": "Emily in Paris",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/kwMqIYOC4U9eK4NZnmmyD8pDEOi.jpg",
                      "type": "tv_shows"
                  },
                  {
                      "id": 81,
                      "external_id": 18165,
                      "external_source": "TMDB",
                      "title": "The Vampire Diaries",
                      "name": "The Vampire Diaries",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/kLEha9zVVv8acGFKTX4gjvSR2Q0.jpg",
                      "type": "tv_shows"
                  },
                  {
                      "id": 258,
                      "external_id": 91239,
                      "external_source": "TMDB",
                      "title": "Bridgerton",
                      "name": "Bridgerton",
                      "thumbnail_url": "https://image.tmdb.org/t/p/original/qaewZKBKmXjb4ZfFBb1LCug6BE8.jpg",
                      "type": "tv_shows"
                  }
              ],
              "memes": [],
              "ugc_user_data": {
                  "right_swipes": "0",
                  "badge_url": "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/ugc-nc-badge.png",
                  "live_memes": "0",
                  "total_memes": "0",
                  "handle_name": "",
                  "state": "NO_UGC_MEME_UPLOADED",
                  "type": "UGC_NORMAL_CREATOR",
                  "profile_ugc_memes": {
                      "total_count": 0,
                      "items": []
                  }
              },
              "is_profile_verified": false,
              "verification_state": "NA",
              "profile_completion_percentage": 75,
              "bio_prompt_responses": [
                  {
                      "prompt": "Bio",
                      "response": "Since I'm not very active on this app, find me on insta - @Sreejataa ..., hoping to get to know you soon !! 🫂"
                  }
              ],
              "languages": [
                  "English",
                  "Hindi",
                  "Punjabi",
                  "Bengali"
              ],
              "religious_belief": "Spiritual",
              "smoking_habit": "Rarely",
              "drinking_habit": "Socially",
              "height": "5' 6\"",
              "hometown": "",
              "dating_intentions": "Go with the flow",
              "is_popular_profile": false,
              "nudge_to_verify": false,
              "popular_profile_meta": null,
              "compliment_buy_drop_off_nudge_meta": null,
              "activity_status": null,
              "user_meme_insights": [],
              "likeability_percentage": 77,
              "match_action_on_user_count": 5273
          },
          "match_details": {
              "match_id": 237269636,
              "chatroom_id": "72d5e7c8-f373-4bea-8d6e-777be598757d",
              "other_user_id": 1229373,
              "other_user_status": null,
              "other_user_meta": null,
              "humor_match_percentage": 75.74,
              "distance": 3.0,
              "location_text": "Bengaluru, Karnataka",
              "is_bff_match": false
          },
          "match_compatibility": {
              "pov": [
                  {
                      "post_id": 275145,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17999681423027979.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_17999681423027979.jpg",
                      "content_blurhash": "9UIX]m~W",
                      "prompt": "Reading is something you both equally enjoy.",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "Reading is something you both equally enjoy.",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  },
                  {
                      "post_id": 345767,
                      "content_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18353294719123226.jpg",
                      "thumbnail_url": "https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/schoomzeApp_insta-content_18353294719123226.jpg",
                      "content_blurhash": "9_MaYI01",
                      "prompt": "You could totally swap anime recs all day",
                      "tag_id": null,
                      "humor_match_percentage": 0.0,
                      "type": "POV_COMMON_INTEREST_LIKED",
                      "bucket": "POV_COMMON_INTEREST_LIKED",
                      "content_type": "image",
                      "card_type": "schmooze_predicts",
                      "card_details": {
                          "compatible_tags": {
                              "header": "",
                              "tags": []
                          },
                          "common_insights": {
                              "prompt": ""
                          },
                          "schmooze_predicts": {
                              "prompt": "You could totally swap anime recs all day",
                              "prompt_header": "Schmooze Predicts"
                          }
                      }
                  }
              ],
              "show_card": true,
              "new_flow": false,
              "version": 2
          },
          "match_user_actions": {
              "compliments": [],
              "is_superliked": false,
              "action_by_user_id": 2346470
          }
      }
  ]
}