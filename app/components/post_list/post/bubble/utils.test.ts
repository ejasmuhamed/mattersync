// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {Post, Preferences, Screens} from '@constants';
import TestHelper from '@test/test_helper';

import {getBubbleTheme, getBubbleWidth, getWallpaperColors, hasInlineMeta, isBubbleLocation, isOwnBubble, isWideBubble, shouldShowAuthor} from './utils';

const ME = 'me';
const wideOptions = {
    appsEnabled: false,
    mmBlocksEnabled: false,
    hasFiles: false,
    hasCustomBody: false,
    isPostAddChannelMember: false,
};
const makePost = (overwrite: Parameters<typeof TestHelper.fakePostModel>[0] = {}) => TestHelper.fakePostModel({
    userId: ME,
    message: 'Hello',
    type: '',
    props: {},
    metadata: {},
    editAt: 0,
    deleteAt: 0,
    ...overwrite,
});

describe('isBubbleLocation', () => {
    it('should use bubbles in conversations but not in result lists', () => {
        expect(isBubbleLocation(Screens.CHANNEL)).toBe(true);
        expect(isBubbleLocation(Screens.THREAD)).toBe(true);
        expect(isBubbleLocation(Screens.PERMALINK)).toBe(true);
        expect(isBubbleLocation(Screens.SEARCH)).toBe(false);
        expect(isBubbleLocation(Screens.PINNED_MESSAGES)).toBe(false);
    });
});

describe('isOwnBubble', () => {
    it('should put only the messages the user wrote on their side', () => {
        expect(isOwnBubble(makePost(), ME)).toBe(true);
        expect(isOwnBubble(makePost({userId: 'other'}), ME)).toBe(false);
        expect(isOwnBubble(makePost({userId: ''}), undefined)).toBe(false);
    });

    it('should not treat integration posts under the user id as own', () => {
        expect(isOwnBubble(makePost({props: {from_webhook: 'true'}}), ME)).toBe(false);
        expect(isOwnBubble(makePost({props: {from_bot: 'true'}}), ME)).toBe(false);
        expect(isOwnBubble(makePost({type: Post.POST_TYPES.SYSTEM_AUTO_RESPONDER}), ME)).toBe(false);
        expect(isOwnBubble(makePost({type: Post.POST_TYPES.EPHEMERAL}), ME)).toBe(false);
    });

    it('should keep a deleted post on its side', () => {
        expect(isOwnBubble(makePost({deleteAt: 1}), ME)).toBe(true);
    });
});

describe('shouldShowAuthor', () => {
    it('should show the author in channels but not in direct messages', () => {
        const post = makePost({userId: 'other'});
        expect(shouldShowAuthor(post, false, false)).toBe(true);
        expect(shouldShowAuthor(post, false, true)).toBe(false);
        expect(shouldShowAuthor(makePost(), true, false)).toBe(false);
    });

    it('should name a webhook in a direct message', () => {
        expect(shouldShowAuthor(makePost({props: {from_webhook: 'true'}}), false, true)).toBe(true);
    });
});

describe('isWideBubble', () => {
    it('should hug plain text', () => {
        expect(isWideBubble(makePost({message: 'a - b, 3.5 > 2 and **bold** #tag'}), wideOptions)).toBe(false);
    });

    it.each([
        ['code block', 'look:\n```\ncode\n```'],
        ['table', '| a | b |\n|---|---|'],
        ['image', '![alt](http://img)'],
        ['list', 'todo:\n- one'],
        ['quote', '> said'],
    ])('should use the full width for a %s', (_, message) => {
        expect(isWideBubble(makePost({message}), wideOptions)).toBe(true);
    });

    it('should use the full width for files, embeds and custom bodies', () => {
        expect(isWideBubble(makePost(), {...wideOptions, hasFiles: true})).toBe(true);
        expect(isWideBubble(makePost(), {...wideOptions, hasCustomBody: true})).toBe(true);
        expect(isWideBubble(makePost({metadata: {embeds: [{type: 'opengraph', url: 'http://a'}]} as PostMetadata}), wideOptions)).toBe(true);
    });

    it('should hug a deleted post even when it had files', () => {
        expect(isWideBubble(makePost({deleteAt: 1}), {...wideOptions, hasFiles: true})).toBe(false);
    });
});

describe('hasInlineMeta', () => {
    it('should put the time beside short single-line text only', () => {
        expect(hasInlineMeta(makePost(), false, false)).toBe(true);
        expect(hasInlineMeta(makePost({message: 'a\nb'}), false, false)).toBe(false);
        expect(hasInlineMeta(makePost({message: 'a'.repeat(60)}), false, false)).toBe(false);
        expect(hasInlineMeta(makePost({editAt: 1}), false, false)).toBe(false);
        expect(hasInlineMeta(makePost(), true, false)).toBe(false);
        expect(hasInlineMeta(makePost(), false, true)).toBe(false);
    });
});

describe('getBubbleWidth', () => {
    it('should leave room for the tablet sidebar until the pane is measured', () => {
        expect(getBubbleWidth(0, 400, false)).toBe(320);
        expect(getBubbleWidth(0, 820, true)).toBe(400);
        expect(getBubbleWidth(300, 400, false)).toBe(240);
    });
});

describe('getBubbleTheme', () => {
    it('should return a stable theme per side', () => {
        const theme = Preferences.THEMES.denim;
        const own = getBubbleTheme(theme, true);
        const other = getBubbleTheme(theme, false);

        expect(getBubbleTheme(theme, true)).toBe(own);
        expect(own.centerChannelBg).not.toBe(other.centerChannelBg);
        expect(own.centerChannelColor).toBe(theme.centerChannelColor);
    });
});

describe('getWallpaperColors', () => {
    it.each(Object.entries(Preferences.THEMES))('should set both kinds of bubble apart from the backdrop in %s', (name, theme) => {
        const {background, doodle} = getWallpaperColors(theme);

        expect(doodle).not.toBe(background);
        expect(getBubbleTheme(theme, true).centerChannelBg).not.toBe(background);
        expect(getBubbleTheme(theme, false).centerChannelBg).not.toBe(background);
    });
});
