import type { MatchProfile } from '@types';
import type { MatchRaw } from '../types';

const transformMatchList = (rawList: MatchRaw[]) => {
  const transformedList: MatchProfile[] = [];

  rawList.forEach((matchItemRaw) => {
    transformedList.push({
      artists: matchItemRaw.artists?.map((artistRaw) => {
        return {
          externalId: artistRaw.external_id,
          externalSource: artistRaw.external_source,
          id: artistRaw.id,
          name: artistRaw.name,
          thumbnailUrl: artistRaw.thumbnail_url,
          title: artistRaw.title,
        };
      }),
      bio: matchItemRaw.bio,
      chatRoomId: matchItemRaw.chatroomId,
      dob: new Date(matchItemRaw.dob),
      firstName: matchItemRaw.first_name,
      gallery: matchItemRaw.gallery,
      gender: matchItemRaw.gender,
      hasSchmoozed: matchItemRaw.other_user_status ?? false,
      humorMatchPercent: matchItemRaw.humor_match_percentage,
      location: matchItemRaw.location_text,
      matchNote: matchItemRaw.other_user_meta?.note_text,
      matchReasons:
        matchItemRaw.match_reasons?.map((reasonRaw) => {
          return {
            contentUrl: reasonRaw.content_url,
            description: reasonRaw.desc,
            postId: reasonRaw.post_id,
            title: reasonRaw.title,
          };
        }) ?? [],
      memes: matchItemRaw.memes,
      memeSeeds:
        matchItemRaw.match_tags?.map((seed) => {
          return {
            id: seed.tag_id,
            name: seed.tag_name,
          };
        }) ?? [],
      profilePhotoUrl: matchItemRaw.profile_photo,
      prompt: matchItemRaw.prompt,
      pronouns: matchItemRaw.pronouns,
      school: matchItemRaw.school,
      userId: matchItemRaw.user_id,
      // userMedia: matchItemRaw.user
      watchlist: matchItemRaw.watchlist?.map((watchlistRaw) => {
        return {
          externalId: watchlistRaw.external_id,
          externalSource: watchlistRaw.external_source,
          id: watchlistRaw.id,
          name: watchlistRaw.name,
          thumbnailUrl: watchlistRaw.thumbnail_url,
          title: watchlistRaw.title,
        };
      }),
      work: matchItemRaw.work,
    });
  });

  return transformedList;
};

export default transformMatchList;
