// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {FAVORITES_CATEGORY} from '@constants/categories';
import {isBoRPost} from '@utils/bor';

import type ChannelModel from '@typings/database/models/servers/channel';
import type PostModel from '@typings/database/models/servers/post';

export const FILTER_ALL = 'all';
export const FILTER_UNREAD = 'unread';

export type Chat = {
    channel: ChannelModel;
    lastPostAt: number;
};

export type ChatCategory = {
    id: string;
    type: string;
    displayName: string;
    channelIds: Set<string>;
};

export type PreviewAttachment = 'voice' | 'image' | 'video' | 'file' | 'burn_on_read';

type PreviewFile = {name: string; mimeType: string};

const VOICE_MESSAGE_PREFIX = 'voice-message-';
const MAX_PREVIEW_LENGTH = 160;

export const sortChats = (chats: Chat[]) => {
    return [...chats].sort((a, b) => b.lastPostAt - a.lastPostAt);
};

export const filterChats = (chats: Chat[], filter: string, categories: ChatCategory[], unreadIds: Set<string>) => {
    if (filter === FILTER_UNREAD) {
        return chats.filter(({channel}) => unreadIds.has(channel.id));
    }

    // The selected category can disappear, for example after switching teams.
    const category = categories.find((c) => c.id === filter);
    return category ? chats.filter(({channel}) => category.channelIds.has(channel.id)) : chats;
};

export const getVisibleCategories = (categories: ChatCategory[]) => {
    return categories.filter((c) => c.type !== FAVORITES_CATEGORY || c.channelIds.size > 0);
};

const getAttachment = (files: PreviewFile[]): PreviewAttachment | undefined => {
    const file = files[0];
    if (!file) {
        return undefined;
    }
    if (file.name.startsWith(VOICE_MESSAGE_PREFIX)) {
        return 'voice';
    }
    if (file.mimeType.startsWith('image/')) {
        return 'image';
    }
    if (file.mimeType.startsWith('video/')) {
        return 'video';
    }
    return 'file';
};

export const getPostPreview = (post: PostModel, files: PreviewFile[]): {attachment?: PreviewAttachment; text: string} => {
    // Showing the content in the list would defeat the purpose of burn-on-read.
    if (isBoRPost(post)) {
        return {attachment: 'burn_on_read', text: ''};
    }

    return {
        attachment: getAttachment(files),
        text: post.message.slice(0, MAX_PREVIEW_LENGTH).replace(/```\w*/g, ' ').replace(/\s+/g, ' ').trim(),
    };
};
