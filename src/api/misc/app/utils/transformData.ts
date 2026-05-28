import { InitData, InitDataPublic, InitDataPublicRaw, Init_Raw } from '@types';

const transformInitData = (rawData: Init_Raw) => {
  const { delete_profile, ugc_terms_and_conditions } = rawData;
  const transformedData: InitData = {
    freeComplimentScreenMaxView: rawData.free_compliment_screen_max_view ?? 0,
    matchFeedbackConfig: {
      isMatchFeedbackEnabled:
        rawData.match_feedback_config?.is_match_feedback_enabled ?? false,
      matchFeedbackMinimumSpacing:
        rawData.match_feedback_config?.match_feedback_minimum_spacing ?? 0,
      matchFeedbackStartingPosition:
        rawData.match_feedback_config?.match_feedback_starting_position ?? 0,
      maxFeedbackSectionCount:
        rawData.match_feedback_config?.max_feedback_section_count ?? 0,
      remainingMatchFeedbackCount:
        rawData.match_feedback_config?.remaining_match_feedback_count ?? 0,
    },
    showGooglePlayPaymentModal: rawData.show_google_play_payment_modal ?? false,
    syFullViewNudgeToSchmoozeThreshold:
      rawData.sy_full_view_nudge_to_schmooze_threshold ?? 0,
    schmoozedYouConfig: {
      complimentsSlotSize:
        rawData.schmoozed_you_config.compliments_slot_size ?? 4,
      totalSyMatchesPerPage:
        rawData.schmoozed_you_config.total_sy_matches_per_page ?? 12,
    },
    aiCallStatus: rawData.ai_call_status ?? 'FREE',
    swiggyValentinesCampaignDetails: {
      isOfferActive:
        rawData.swiggy_valentines_campaign_details.is_offer_active ?? false,
      maxLimitPerDay:
        rawData.swiggy_valentines_campaign_details.max_limit_per_day ?? 0,
      maxLimitPerUser:
        rawData.swiggy_valentines_campaign_details.max_limit_per_user ?? 0,
      minMessageCount:
        rawData.swiggy_valentines_campaign_details.min_message_count ?? 0,
      couponCode: rawData.swiggy_valentines_campaign_details.coupon_code,
      linkUrl: rawData.swiggy_valentines_campaign_details.link_url,
    },
    onboardingProfilePhotoGuide: {
      male: rawData.onboarding_profile_photo_guide.Male,
      female: rawData.onboarding_profile_photo_guide.Female,
      nonBinary: rawData.onboarding_profile_photo_guide['Non-Binary'],
    },
    showPositiveReactionNudge: rawData.show_positive_reaction_nudge ?? false,
    isValentineCampaignActive: rawData.is_valentine_campaign_active ?? false,
    isWomensDayCampaignActive: rawData.is_womens_day_campaign_active ?? false,
    showUpdateDatingIntentionsBottomSheet:
      rawData.show_update_dating_intentions_bottom_sheet,
    datingIntentionChoicesWithDescription:
      rawData.dating_intention_choices_with_description,
    photoUploadInfo: rawData.photo_upload_info,
    promptsWithCategories: rawData.prompts_with_categories?.map((category) => ({
      ...category,
      prompts: category.prompts?.filter((p) => p !== 'Bio'),
    })),
    bioGuide: rawData.bio_guide,
    isRekogFaceLivenessEnabled: rawData.is_rekog_face_liveness_enabled ?? false,
    credentials: {
      cloudinary: {
        cloudinaryDomain: rawData.credentials.cloudinary.cloudinary_domain,
        cloudinaryPresets: {
          chat: rawData.credentials.cloudinary.cloudinary_presets.chat,
          userMemes:
            rawData.credentials.cloudinary.cloudinary_presets.user_memes,
          userPics: rawData.credentials.cloudinary.cloudinary_presets.user_pics,
        },
        cloudName: rawData.credentials.cloudinary.cloud_name,
      },
      fbAccessToken: rawData.credentials.fb_access_token,
      gSignInWebClientId: {
        prod: rawData.credentials.g_sign_in_web_client_id.prod,
        stag: rawData.credentials.g_sign_in_web_client_id.stag,
      },
      instagramAppId: rawData.credentials.instagram_app_id,
      snapAppId: rawData.credentials.snap_app_id,
      snapchatToken: rawData.credentials.snapchat_token,
      spotifyKeys: {
        clientId: rawData.credentials.spotify_keys.client_id,
        clientSecret: rawData.credentials.spotify_keys.client_secret,
      },
      tmdbApiKey: rawData.credentials.tmdb_api_key,
      uxCamAppKey: rawData.credentials.ux_cam_app_key,
    },
    aiBotData: {
      giftUrlMap: {
        candle: rawData.ai_bot_data.gift_url_map.CANDLE,
        chocolate: rawData.ai_bot_data.gift_url_map.CHOCOLATE,
        crown: rawData.ai_bot_data.gift_url_map.CROWN,
        notebook: rawData.ai_bot_data.gift_url_map.NOTEBOOK,
        tea: rawData.ai_bot_data.gift_url_map.TEA,
        thuglifeSpecs: rawData.ai_bot_data.gift_url_map.THUGLIFE_SPECS,
        tissueBox: rawData.ai_bot_data.gift_url_map.TISSUE_BOX,
        rose: rawData.ai_bot_data.gift_url_map.ROSE,
      },
      purchaseSheetTextMap: {
        cupid: rawData.ai_bot_data.purchase_sheet_text_map.cupid,
        rant: rawData.ai_bot_data.purchase_sheet_text_map.rant,
        roast: rawData.ai_bot_data.purchase_sheet_text_map.roast,
        sexualWellness:
          rawData.ai_bot_data.purchase_sheet_text_map.sexual_wellness,
      },
    },
    isConnectedAccountBlockerEnabled:
      rawData.is_connected_account_blocker_enabled ?? false,
    showPriceWhilePurchase: rawData.show_price_while_purchase ?? false,
    isOffersFlowEnabled: rawData.is_offers_flow_enabled ?? true,
    hasSignedUpViaEmail: rawData.has_signed_up_via_email,
    isReadReceiptFeatureEnabled: rawData.is_read_receipt_feature_enabled,
    profileVerificationPlaceholder: {
      images: rawData.profile_verification_placeholder.images,
      other: rawData.profile_verification_placeholder.other.map((item) => ({
        iconUrl: item.icon_url,
        text: item.text,
      })),
      livenessData: {
        photoSensitivityWarning: {
          ...rawData.profile_verification_placeholder.liveness_data
            .photo_sensitivity_warning,
          brightnessIconUrl:
            rawData.profile_verification_placeholder.liveness_data
              .photo_sensitivity_warning.brightness_icon_url ?? '',
          dangerIconUrl:
            rawData.profile_verification_placeholder.liveness_data
              .photo_sensitivity_warning.danger_icon_url ?? '',
        },
        verificationChecklist:
          rawData.profile_verification_placeholder.liveness_data
            .verification_checklist ?? [],
        goodFitWarning:
          rawData.profile_verification_placeholder.liveness_data
            .good_fit_warning,
        tooFarWarning:
          rawData.profile_verification_placeholder.liveness_data
            .too_far_warning,
      },
    },
    allUgcRelatedConfigs: {
      generateBlurhash:
        rawData.all_ugc_related_configs.generate_blurhash ?? false,
      ugcPublishSections: rawData.all_ugc_related_configs.ugc_publish_sections,
      showNewBubbleOnProfileSection:
        rawData.all_ugc_related_configs.show_new_bubble_on_profile_section,
      ugcPublishSectionSettings: {
        meme: {
          header:
            rawData.all_ugc_related_configs.ugc_publish_section_settings.meme
              .header,

          publishSections:
            rawData.all_ugc_related_configs.ugc_publish_section_settings.meme.publish_sections.map(
              (section) => ({
                description: section.description,
                iconUrl: section.icon_url,
                id: section.id,
                name: section.name,
                title: section.title,
              })
            ),
          title:
            rawData.all_ugc_related_configs.ugc_publish_section_settings.meme
              .title,
        },
        global: {
          header:
            rawData.all_ugc_related_configs.ugc_publish_section_settings.global
              .header,
          publishSections:
            rawData.all_ugc_related_configs.ugc_publish_section_settings.global.publish_sections.map(
              (section) => ({
                description: section.description,
                iconUrl: section.icon_url,
                id: section.id,
                name: section.name,
                title: section.title,
              })
            ),
          title:
            rawData.all_ugc_related_configs.ugc_publish_section_settings.global
              .title,
        },
      },
      maxDelete: rawData.all_ugc_related_configs.max_delete,
      maxPin: rawData.all_ugc_related_configs.max_pin,
      faqList:
        rawData.all_ugc_related_configs.faq_list.map((faq) => ({
          body: faq.body,
          title: faq.title,
          visibleFor: faq.visible_for,
        })) ?? [],
    },

    photoUploadPlaceholder: {
      images: rawData.photo_upload_placeholder?.images ?? [],
      text: {
        female: rawData.photo_upload_placeholder?.text?.female ?? '',
        male: rawData.photo_upload_placeholder?.text?.male ?? '',
        nonBinary: rawData.photo_upload_placeholder?.text?.non_binary ?? '',
      },
    },
    isInviteYourCrushFlowEnabled:
      rawData.is_invite_your_crush_flow_enabled ?? false,
    msUploadSources: {
      poseVerification: rawData.ms_upload_sources.pose_verification,
    },
    awsUploadSources: rawData.aws_upload_sources,
    photoAssistantData: rawData.photo_assistant_data.map((data) => ({
      title: data.title,
      description: data.description,
      url: data.url,
      blurredUrl: data.blurred_url,
    })),
    dateSafelyData: rawData.date_safely_data.map((data) => ({
      title: data.title,
      description: data.description,
      url: data.url,
      blurredUrl: data.blurred_url,
    })),
    excludeComplimentOnPovCardTypes:
      rawData.exclude_compliment_on_pov_card_types ?? [],
    faqList: rawData.faq_list,
    drinkingHabitChoices: rawData.drinking_habit_choices,
    smokingHabitChoices: rawData.smoking_habit_choices,
    religiousBeliefChoices: rawData.religious_belief_choices,
    datingIntentionChoices: rawData.dating_intention_choices,
    autoFillLanguages: rawData.auto_fill_languages,
    frequentlySelectedLanguages: rawData.frequently_selected_languages,
    customerSupportDefaultMessages: {
      queryMessage: rawData.customer_support_default_messages.query_message,
    },
    tagsForReportFlow:
      rawData.tags_for_report_flow.map((tag) => ({
        tagName: tag.tag_name,
      })) ?? [],
    isMovieTvMusicEnabledInOnboarding:
      rawData.is_movie_tv_music_enabled_in_onboarding,
    isSpotifyConnectEnabled: rawData.is_spotify_connect_enabled,
    isReferralFlowEnabled: rawData.is_referral_flow_enabled,
    askAQuestionPrompts: rawData.ask_a_question_prompts?.filter(
      (p) => p !== 'Bio'
    ),
    isRelateAnimationEnabled: rawData.is_relate_animation_enabled,
    suggestedInterests: {
      artists: rawData.suggested_interests.artists.map((artist) => ({
        externalId: artist.external_id,
        externalSource: artist.external_source,
        name: artist.name,
        thumbnailUrl: artist?.thumbnail_url ?? '',
        title: artist.title,
      })),
    },
    deleteProfile: {
      headerText: delete_profile.header_text,
      options: delete_profile.options,
      optionsWithTextbox: delete_profile.options_with_textbox,
    },
    gender: rawData.gender,
    matchWithGender: rawData.match_with_gender,
    isMonetizationEnabled: rawData.is_monetization_enabled,
    ugcModerationGuidelines: rawData.ugc_moderation_guidelines.map(
      (guideline) => ({
        text: guideline.text ?? '',
        icon: guideline.icon ?? '',
        iconUrl: guideline.icon_url ?? '',
      })
    ),
    isUgcEnabled: rawData.is_ugc_enabled ?? true,
    prompt: rawData.prompt?.filter((p) => p !== 'Bio'),
    pronouns: rawData.pronouns,
    reportPost: rawData.report_post,
    reportProfile: rawData.report_profile,
    isIncognitoEnabled: rawData.is_incognito_enabled,
    sharePlatforms: rawData.share_platforms,
    ugcCreatorFaqData: {
      guidelines: rawData.ugc_creator_faq_data?.guidelines,
      termsAndConditions: rawData.ugc_creator_faq_data?.terms_and_conditions,
    },
    ugcTermsAndConditions: ugc_terms_and_conditions.map((tnc) => {
      return {
        iconUrl: tnc.icon_url ?? '',
        text: tnc.text,
        icon: tnc.icon ?? '',
      };
    }),
    ratingReviewOptions: {
      options: rawData.rating_review_options.options,
      textOptions: rawData.rating_review_options.text_options,
    },
    restrictLocation: rawData.restrict_location,
    isLaunched: rawData.is_launched,
    isEarlyUserFlowEnabled: rawData.is_early_user_flow_enabled,
    userAppConfig: {
      onboardingAboutMeOpened:
        rawData.user_app_config.onboardingAboutMeOpened ?? false,
      onboardingIdealMatchOpened:
        rawData.user_app_config.onboardingIdealMatchOpened ?? false,
      curatedProfilesIntroCardShown:
        rawData.user_app_config.curatedProfilesIntroCardShown ?? false,
      matchMakerIntroShown:
        rawData.user_app_config.matchMakerIntroShown ?? false,
      travelPassIntroCardShown:
        rawData.user_app_config.travelPassIntroCardShown ?? false,
      shownReligiousBelief:
        rawData.user_app_config.shownReligiousBelief ?? false,
      aiForProfileIntroCardShown:
        rawData.user_app_config.aiForProfileIntroCardShown ?? false,
      aiCompanionIntroCardShown:
        rawData.user_app_config.aiCompanionIntroCardShown ?? false,
      boostProfileIntroCardShown:
        rawData.user_app_config.boostProfileIntroCardShown ?? false,
      hideAIBotNewTag: rawData.user_app_config.hideAIBotNewTag ?? false,
      // behaviorScore: {
      //   cardShownCount:
      //     rawData.user_app_config?.behaviorScore?.cardShownCount ?? 0,
      //   cardShownDate:
      //     rawData.user_app_config?.behaviorScore?.cardShownDate ?? '',
      //   introShown: rawData.user_app_config?.behaviorScore?.introShown ?? false,
      // },
      freeComplimentCardShownDate:
        rawData.user_app_config.freeComplimentCardShownDate ?? '',
      freeComplimentCardShownCount:
        rawData.user_app_config.freeComplimentCardShownCount ?? 0,
      shownFreeComplimentAddedHeader:
        rawData.user_app_config.shownFreeComplimentAddedHeader ?? false,
      isFreeComplimentAvailable:
        rawData.user_app_config.isFreeComplimentAvailable ?? false,
      freeComplimentExpiryTime:
        rawData.user_app_config.freeComplimentExpiryTime ?? 0,
      memeVibeModalShown: rawData.user_app_config.memeVibeModalShown ?? false,
      swiggyCampaignShownDate:
        rawData.user_app_config.swiggyCampaignShownDate ?? '',
      swiggyCouponChatIds: rawData.user_app_config.swiggyCouponChatIds ?? [],
      swiggyFirstCouponApiCall:
        rawData.user_app_config.swiggyFirstCouponApiCall ?? false,
      hasRearrangedPhotos: rawData.user_app_config.hasRearrangedPhotos ?? false,
      communityMessageSent: rawData.user_app_config.communityMessageSent,
      chatAssistantFTUEShown:
        rawData.user_app_config.chatAssistantFTUEShown ?? false,
      verifyNudgeModalShown:
        rawData.user_app_config.verifyNudgeModalShown ?? false,
      ugcFtueShown: rawData.user_app_config.ugcFtueShown ?? false,
      ugcPrivateSheetTextAppeared:
        rawData.user_app_config.ugcPrivateSheetTextAppeared ?? false,

      firstChatroomId: rawData.user_app_config.firstChatroomId ?? 'NA',
      isDateSafetyModalShown:
        rawData.user_app_config.isDateSafetyModalShown ?? false,
      firstTimeComplimentModalShown:
        rawData.user_app_config.firstTimeComplimentModalShown ?? false,
      appKilledAfterYay: rawData.user_app_config.appKilledAfterYay ?? false,
      firstTimeNewMatchModalShown:
        rawData.user_app_config.firstTimeNewMatchModalShown ?? false,
      test: rawData.user_app_config.test ?? false,
      ugcTncAccepted: rawData.user_app_config.ugcTncAccepted ?? false,
      rejectedModalShown: rawData.user_app_config.rejectedModalShown ?? false,
      verificationDisclaimerShown:
        rawData.user_app_config.verificationDisclaimerShown ?? false,
      earlyUserModalShown: rawData.user_app_config.earlyUserModalShown ?? false,
      appsflyerPostbackSent:
        rawData.user_app_config.appsflyerPostbackSent ?? false,
      chatInterventionShownAt:
        rawData.user_app_config.chatInterventionShownAt ?? null,
      editProfileInterventionShownAt:
        rawData.user_app_config.editProfileInterventionShownAt ?? null,
      notificationPromptShownAt:
        rawData.user_app_config.notificationPromptShownAt ?? null,
      firstMatchRecShown: rawData.user_app_config.firstMatchRecShown ?? false,
      matchRecCount: rawData.user_app_config.matchRecCount ?? 0,
      firstSchmoozedYouMatchShown:
        rawData.user_app_config.firstSchmoozedYouMatchShown ?? false,
      schmoozedYouChatroomId:
        rawData.user_app_config.schmoozedYouChatroomId ?? null,
      showSchmoozedYouIntroduction:
        rawData.user_app_config.showSchmoozedYouIntroduction ?? false,
      matchFUEShown: rawData.user_app_config.matchFUEShown ?? false,
      adEvents: rawData.user_app_config.adEvents ?? {},
      schmoozedYouIntroductionShown:
        rawData.user_app_config.schmoozedYouIntroductionShown ?? false,
      showSchmoozedYouIntervention:
        rawData.user_app_config.showSchmoozedYouIntervention ?? false,
      checkedInstalledPlatform:
        rawData.user_app_config.checkedInstalledPlatform ?? true,
      firstSchmoozedYou: {
        matchId: rawData.user_app_config.firstSchmoozedYou?.matchId ?? 0,
        reaction: rawData.user_app_config.firstSchmoozedYou?.reaction ?? '',
      },
      clickedInstagramFollow:
        rawData.user_app_config.clickedInstagramFollow ?? false,
      hasClosedChatroomSafety:
        rawData.user_app_config.hasClosedChatroomSafety ?? false,
      activityDateSet: rawData.user_app_config.activityDateSet ?? [],
      showReadReceiptContainer:
        rawData.user_app_config.showReadReceiptContainer ?? true,
      showWeMetNewBadge: rawData.user_app_config.showWeMetNewBadge ?? true,
      showWeMetTooltip: rawData.user_app_config.showWeMetTooltip ?? true,
      showWeMetChatroomOptionSheet:
        rawData.user_app_config.showWeMetChatroomOptionSheet ?? true,
      showReadReceiptGuide:
        rawData.user_app_config.showReadReceiptGuide ?? true,
      communityGuidelinesAccepted:
        rawData.user_app_config.communityGuidelinesAccepted ?? false,
      showPromptsTooltip: rawData.user_app_config.showPromptsTooltip ?? 0,
      shownInsightTabTooltip:
        rawData.user_app_config.shownInsightTabTooltip ?? false,
      shownInsightTabIntro:
        rawData.user_app_config.shownInsightTabIntro ?? false,
      shownAskAiTooltipInNewMatch:
        rawData.user_app_config.shownAskAiTooltipInNewMatch ?? false,
      shownShortcutTooltip:
        rawData.user_app_config.shownShortcutTooltip ?? false,
      showShortcutIntro: rawData.user_app_config.showShortcutIntro ?? false,
      hideShortcutTabNewTag:
        rawData.user_app_config.hideShortcutTabNewTag ?? false,
      shortcutNudgeModal: {
        modalShownCount:
          rawData.user_app_config.shortcutNudgeModal?.modalShownCount ?? 0,
        modalShownDate:
          rawData.user_app_config?.shortcutNudgeModal?.modalShownDate ?? '',
      },
      poke: {
        showPokeNotificationNudge:
          rawData.user_app_config.poke?.showPokeNotificationNudge ?? false,
        showPokeIntro: rawData.user_app_config.poke?.showPokeIntro ?? false,
        previousPokeDate: rawData.user_app_config.poke?.previousPokeDate ?? 0,
      },
      bookmarkIntro: {
        introModalShown:
          rawData.user_app_config.bookmarkIntro?.introModalShown ?? false,
        tooltipShown:
          rawData.user_app_config?.bookmarkIntro?.tooltipShown ?? false,
      },
      hideReferEarnInShareMeme:
        rawData.user_app_config.hideReferEarnInShareMeme ?? false,
      shownSearchIconTooltip:
        rawData.user_app_config.shownSearchIconTooltip ?? false,
      referralNudge: rawData.user_app_config.referralNudge,
      syAdvancedFilterFTUEShown:
        rawData.user_app_config.syAdvancedFilterFTUEShown ?? false,
      undoTipsShown: rawData.user_app_config.undoTipsShown ?? false,
      shownQuickThingsInMMChat:
        rawData.user_app_config.shownQuickThingsInMMChat ?? false,
      meetTabClickedDate: rawData.user_app_config.meetTabClickedDate ?? false,
      shortcutTabClickedDate:
        rawData.user_app_config.shortcutTabClickedDate ?? false,
      hideAiSearchStar: rawData.user_app_config.hideAiSearchStar ?? false,
      globalAiSearchCardShown:
        rawData.user_app_config.globalAiSearchCardShown ?? false,
      ugcDiscontinuedSheetShown:
        rawData.user_app_config.ugcDiscontinuedSheetShown ?? false,
      ugcDiscontinuedCardShown:
        rawData.user_app_config.ugcDiscontinuedCardShown ?? false,
      viewOnceNudgeShown: rawData.user_app_config.viewOnceNudgeShown ?? false,
      hasTriedAiCompanion: rawData.user_app_config.hasTriedAiCompanion ?? false,
      hasAiCompanionNudgeCtaClicked:
        rawData.user_app_config.hasAiCompanionNudgeCtaClicked ?? false,
      skippedNudgeCardDate: rawData.user_app_config.skippedNudgeCardDate ?? '',
    },
    cancelSubscription: rawData.cancel_subscription,
    isInstagramConnectEnabled: rawData.is_instagram_connect_enabled ?? false,
    matchUserCount: rawData.match_user_count ?? '50k+',
    isCustomMediaPickerEnabled: rawData.is_custom_media_picker_enabled ?? false,
    showCompleteProfileCard: rawData.show_complete_profile_card ?? false,
    deleteProfileWithUrls: rawData.delete_profile_with_urls ?? [],
    schmoozeInstaFollowerCount: rawData.schmooze_insta_follower_count ?? '70k',
    liveInCitiesCount: rawData.live_in_cities_count ?? 17,
    liveInCitiesMapUrl:
      rawData.live_in_cities_map_url ??
      'https://vormir.schmooze.tech/app-assets/other/launched-cities-17.png',
    schmoozeInstaDetails: {
      followerCount: rawData.schmooze_insta_details.follower_count,
      media: rawData.schmooze_insta_details.media.map((item) => {
        return {
          igLink: item.ig_link,
          type: item.type,
          url: item.url,
        };
      }),
    },
    showRatingCard: rawData.show_rating_card ?? false,
    showDistanceSlider: rawData.show_distance_slider,
    u1AiSearchPlaceholderSuggestions:
      rawData.u1_ai_search_placeholder_suggestions ?? [],
    bypassLocationVersion: rawData.bypass_location_version,
    showPauseAccount: rawData.show_pause_account ?? false,
    isUnderageFlowActive: rawData.is_underage_flow_active ?? false,
    minAgeAllowedOnApp: rawData.min_age_allowed_on_app ?? 13,
    sendSessionTimeTrackingEventToBackend:
      rawData.send_session_time_tracking_event_to_backend,
    sendSessionTimeTrackingEventToMixpanel:
      rawData.send_session_time_tracking_event_to_mixpanel,
    isNotificationCentreEnabled:
      rawData.is_notification_centre_enabled ?? false,
    onbIntroVideo: {
      male: rawData.onb_intro_video?.Male,
      female: rawData.onb_intro_video?.Female,
      nonBinary: rawData.onb_intro_video?.['Non-Binary'],
    },
    insightsConfig: {
      emptyStateText: rawData.insights_config?.empty_state_text,
      emptyStateImages: rawData.insights_config?.empty_state_images,
    },
    isAiComplimentEnabled: rawData.is_ai_compliment_enabled ?? false,
    newMatchExpiryTimeHours: rawData.new_match_expiry_time_hours,
    syAdvancedFilterConfig: {
      ageRange: {
        min: rawData.sy_advanced_filter_config?.age_range?.min ?? 18,
        max: rawData.sy_advanced_filter_config?.age_range?.max ?? 45,
      },
      heightRangeInches: {
        min: rawData.sy_advanced_filter_config?.height_range_inches?.min ?? 36,
        max: rawData.sy_advanced_filter_config?.height_range_inches?.max ?? 84,
      },
      maxDistanceKm: rawData.sy_advanced_filter_config?.max_distance_km ?? 120,
      datingIntentionsChoices:
        rawData.sy_advanced_filter_config?.dating_intentions_choices ?? [],
      smokingHabitChoices:
        rawData.sy_advanced_filter_config?.smoking_habit_choices ?? [],
      drinkingHabitChoices:
        rawData.sy_advanced_filter_config?.drinking_habit_choices ?? [],
      languagesChoices:
        rawData.sy_advanced_filter_config?.languages_choices ?? [],
      religiousBeliefChoices:
        rawData.sy_advanced_filter_config?.religious_belief_choices ?? [],
      allowBeyondMaxDistance:
        rawData.sy_advanced_filter_config?.allow_beyond_max_distance ?? false,
    },
    interestCategories: rawData.interest_categories
      ? rawData.interest_categories.map((category) => {
          return {
            categoryId: category.category_id,
            categoryDisplayName: category.category_display_name,
            interests: category.interests.map((interest) => ({
              id: interest.id,
              name: interest.name,
              displayName: interest.display_name,
              isUserGenerated: interest.is_user_generated,
              categoryId: category.category_id,
            })),
          };
        })
      : [],
    isMatchMakerMonetizationEnabled:
      rawData.is_match_maker_monetization_enabled ?? true,
    matchreactionFabVariant: rawData.matchreaction_fab_variant ?? 'A',
    matchmakerTextVariant: rawData.matchmaker_text_variant ?? 'A',
  };
  return transformedData;
};

const transformPublicInitData = (
  raw_data: InitDataPublicRaw
): InitDataPublic => {
  return {
    credentials: {
      appsflyer: {
        keys: {
          appId: raw_data.credentials.appsflyer.keys.app_id,
          devKey: raw_data.credentials.appsflyer.keys.dev_key,
          oneLinkId: raw_data.credentials.appsflyer.keys.one_link_id,
        },
        otherOptions: {
          brandDomain:
            raw_data.credentials.appsflyer.other_options.brand_domain,
        },
      },
      gSignInWebClientId: raw_data.credentials.g_sign_in_web_client_id,
    },
  };
};

export { transformInitData, transformPublicInitData };
