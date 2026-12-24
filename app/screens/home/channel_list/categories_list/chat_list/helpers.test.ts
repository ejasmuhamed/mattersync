// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {CHANNELS_CATEGORY, FAVORITES_CATEGORY} from '@constants/categories';
import {PostTypes} from '@constants/post';
import TestHelper from '@test/test_helper';

import {FILTER_ALL, FILTER_UNREAD, filterChats, getPostPreview, getVisibleCategories, sortChats, type ChatCategory} from './helpers';

const chat = (id: string, lastPostAt: number) => ({channel: TestHelper.fakeChannelModel({id}), lastPostAt});
const category = (id: string, channelIds: string[], type = 'custom'): ChatCategory => ({id, type, displayName: id, channelIds: new Set(channelIds)});
const ids = (chats: Array<ReturnType<typeof chat>>) => chats.map((c) => c.channel.id);

describe('chat list helpers', () => {
    const chats = [chat('a', 1), chat('b', 3), chat('c', 2)];

    it('should sort the most recent chat first without changing the input', () => {
        expect(ids(sortChats(chats))).toEqual(['b', 'c', 'a']);
        expect(ids(chats)).toEqual(['a', 'b', 'c']);
    });

    it('should filter by unread and by category', () => {
        const categories = [category('work', ['a', 'c'])];
        expect(ids(filterChats(chats, FILTER_ALL, categories, new Set(['c'])))).toEqual(['a', 'b', 'c']);
        expect(ids(filterChats(chats, FILTER_UNREAD, categories, new Set(['c'])))).toEqual(['c']);
        expect(ids(filterChats(chats, 'work', categories, new Set()))).toEqual(['a', 'c']);
    });

    it('should show every chat when the selected category no longer exists', () => {
        expect(ids(filterChats(chats, 'gone', [], new Set()))).toEqual(['a', 'b', 'c']);
    });

    it('should hide favorites only while empty', () => {
        const channels = category('channels', [], CHANNELS_CATEGORY);
        expect(getVisibleCategories([category('fav', [], FAVORITES_CATEGORY), channels])).toEqual([channels]);
        expect(getVisibleCategories([category('fav', ['a'], FAVORITES_CATEGORY)])).toHaveLength(1);
    });
});

describe('getPostPreview', () => {
    it('should put the message on one line', () => {
        const post = TestHelper.fakePostModel({message: 'Hello\n\n```js\ncode```  there'});
        expect(getPostPreview(post, [])).toEqual({attachment: undefined, text: 'Hello code there'});
    });

    it.each([
        ['voice', {name: 'voice-message-abc.m4a', mimeType: 'audio/mp4'}],
        ['image', {name: 'a.png', mimeType: 'image/png'}],
        ['video', {name: 'a.mp4', mimeType: 'video/mp4'}],
        ['file', {name: 'a.pdf', mimeType: 'application/pdf'}],
    ])('should describe a %s attachment', (attachment, file) => {
        expect(getPostPreview(TestHelper.fakePostModel({message: ''}), [file])).toEqual({attachment, text: ''});
    });

    it('should never reveal a burn-on-read message', () => {
        const post = TestHelper.fakePostModel({message: 'secret', type: PostTypes.BURN_ON_READ});
        expect(getPostPreview(post, [{name: 'a.png', mimeType: 'image/png'}])).toEqual({attachment: 'burn_on_read', text: ''});
    });
});
