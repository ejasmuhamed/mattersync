// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import tinyColor from 'tinycolor2';

import {Post, Screens} from '@constants';
import {TABLET_SIDEBAR_WIDTH} from '@constants/view';
import {PLAYBOOKS_UPDATE_STATUS_POST_TYPE} from '@playbooks/constants/plugin';
import {fromAutoResponder, hasInteractivePostContent, isEdited, isFromBot, isFromWebhook} from '@utils/post';
import {blendColors} from '@utils/theme';

import type PostModel from '@typings/database/models/servers/post';
import type {AvailableScreens} from '@typings/screens/navigation';

export const BUBBLE_PADDING_HORIZONTAL = 12;

const BUBBLE_WIDTH_RATIO = 0.8;
const MAX_BUBBLE_WIDTH = 560;
const INLINE_META_MAX_LENGTH = 24;
const BUBBLE_SCREENS = new Set<AvailableScreens>([Screens.CHANNEL, Screens.THREAD, Screens.PERMALINK]);

// Blocks laid out with flex or explicit widths, which collapse inside a bubble that hugs its content.
const BLOCK_MARKDOWN = /```|~~~|!\[|\$\$|^(?: {4}|\t)|^\s*(?:[-*+]|\d+[.)])\s|^\s*>|^\s*#{1,6}\s|^.*\|.*$/m;

// The green of the user's own messages.
const LIGHT_OWN_BUBBLE_TINT = '#52b848';
const DARK_OWN_BUBBLE_TINT = '#1c9a68';

// The warm paper tone behind chats in light themes.
const LIGHT_WALLPAPER_TINT = '#c8a06a';

type BubbleThemes = {own: Theme; other: Theme};
type WallpaperColors = {background: string; doodle: string};
const bubbleThemes = new WeakMap<Theme, BubbleThemes>();

// Deleted posts are not included, unlike isPostEphemeral: they stay on their author's side.
const isEphemeralNote = (post: PostModel) => {
    return post.type === Post.POST_TYPES.EPHEMERAL || post.type === Post.POST_TYPES.EPHEMERAL_ADD_TO_CHANNEL;
};

export const isBubbleLocation = (location: AvailableScreens) => BUBBLE_SCREENS.has(location);

/**
 * Whether a post goes on the current user's side. Integrations can post under the user's id,
 * and those are not messages the user wrote.
 */
export const isOwnBubble = (post: PostModel, currentUserId?: string) => {
    return Boolean(currentUserId) &&
        post.userId === currentUserId &&
        !isFromWebhook(post) &&
        !isFromBot(post) &&
        !fromAutoResponder(post) &&
        !isEphemeralNote(post);
};

/**
 * In a direct message the channel title already names the other person, unless something else posted.
 */
export const shouldShowAuthor = (post: PostModel, isOwn: boolean, isDirectMessage: boolean) => {
    if (isOwn) {
        return false;
    }
    return !isDirectMessage || isFromWebhook(post) || isEphemeralNote(post) || fromAutoResponder(post);
};

type WideBubbleOptions = {
    appsEnabled: boolean;
    mmBlocksEnabled: boolean;
    hasFiles: boolean;
    hasCustomBody: boolean;
    isPostAddChannelMember: boolean;
};

export const isWideBubble = (post: PostModel, {appsEnabled, mmBlocksEnabled, hasFiles, hasCustomBody, isPostAddChannelMember}: WideBubbleOptions) => {
    if (hasCustomBody) {
        return true;
    }
    if (post.deleteAt) {
        return false;
    }

    const {props, metadata} = post;
    return hasFiles ||
        isPostAddChannelMember ||
        post.type === PLAYBOOKS_UPDATE_STATUS_POST_TYPE ||
        Boolean(metadata?.embeds?.length) ||
        Boolean(metadata?.redacted_file_count) ||
        Boolean(metadata?.priority?.requested_ack) ||
        (appsEnabled && Array.isArray(props?.app_bindings) && props.app_bindings.length > 0) ||
        (Array.isArray(props?.attachments) && props.attachments.length > 0) ||
        hasInteractivePostContent(post, mmBlocksEnabled) ||
        BLOCK_MARKDOWN.test(post.message);
};

/** Whether the time fits beside the text instead of needing its own line. */
export const hasInlineMeta = (post: PostModel, isWide: boolean, isJumboEmoji: boolean) => {
    return !isWide &&
        !isJumboEmoji &&
        !post.deleteAt &&
        !isEdited(post) &&
        post.message.length <= INLINE_META_MAX_LENGTH &&
        !post.message.includes('\n');
};

export const getBubbleWidth = (measuredWidth: number, windowWidth: number, isTablet: boolean) => {
    const paneWidth = measuredWidth || (isTablet ? windowWidth - TABLET_SIDEBAR_WIDTH : windowWidth);
    return Math.min(Math.floor(paneWidth * BUBBLE_WIDTH_RATIO), MAX_BUBBLE_WIDTH);
};

/** The chat backdrop: warm in light themes, a shade deeper than the app's background in dark ones. */
export const getWallpaperColors = (theme: Theme): WallpaperColors => {
    if (tinyColor(theme.centerChannelBg).isDark()) {
        const background = blendColors(theme.centerChannelBg, '#000000', 0.35, true);
        return {background, doodle: blendColors(background, theme.centerChannelColor, 0.09, true)};
    }

    const background = blendColors(theme.centerChannelBg, LIGHT_WALLPAPER_TINT, 0.22, true);
    return {background, doodle: blendColors(background, '#6b4a1e', 0.13, true)};
};

/**
 * The app theme with its background swapped for the bubble's, so fades and overlays inside a bubble blend in.
 */
export const getBubbleTheme = (theme: Theme, isOwn: boolean): Theme => {
    let themes = bubbleThemes.get(theme);
    if (!themes) {
        const isDark = tinyColor(theme.centerChannelBg).isDark();
        themes = {
            own: {
                ...theme,
                centerChannelBg: isDark ? blendColors(theme.centerChannelBg, DARK_OWN_BUBBLE_TINT, 0.32, true) : blendColors(theme.centerChannelBg, LIGHT_OWN_BUBBLE_TINT, 0.2, true),

                // Links need more contrast on the green than on the app's background.
                linkColor: blendColors(theme.linkColor, isDark ? '#ffffff' : '#000000', isDark ? 0.4 : 0.2, true),
            },
            other: {...theme, centerChannelBg: blendColors(theme.centerChannelBg, theme.centerChannelColor, isDark ? 0.08 : 0, true)},
        };
        bubbleThemes.set(theme, themes);
    }
    return isOwn ? themes.own : themes.other;
};

/** A stable color per person, readable on the theme's background. */
export const getAuthorColor = (userId: string, theme: Theme) => {
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
        hash = ((hash * 31) + userId.charCodeAt(i)) % 360;
    }
    const lightness = tinyColor(theme.centerChannelBg).isDark() ? 0.72 : 0.36;
    return tinyColor({h: hash, s: 0.6, l: lightness}).toHexString();
};
