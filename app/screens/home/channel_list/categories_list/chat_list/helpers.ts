// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {General} from '@constants';
import {FAVORITES_CATEGORY} from '@constants/categories';
import {isBoRPost} from '@utils/bor';
import {getUserIdFromChannelName} from '@utils/user';

import type ChannelModel from '@typings/database/models/servers/channel';
import type PostModel from '@typings/database/models/servers/post';

export const FILTER_ALL = 'all';
export const FILTER_UNREAD = 'unread';
export const FILTER_AGENTS = 'agents';

export type Chat = {
    channel: ChannelModel;
    lastPostAt: number;
};

export type Agent = {
    id: string;
    displayName: string;
    lastIconUpdate: number;
    username: string;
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

// Enough of the message to still fill the preview once the markup is gone.
const MAX_PREVIEW_SOURCE = 600;

export const sortChats = (chats: Chat[]) => {
    return [...chats].sort((a, b) => b.lastPostAt - a.lastPostAt);
};

/** Tells the chats with agents apart, and which agents have no chat in the list yet. */
export const matchAgents = (chats: Chat[], agents: Agent[], currentUserId: string) => {
    const agentIds = new Set(agents.map((a) => a.id));
    const chatIds = new Set<string>();
    const startedIds = new Set<string>();

    if (agentIds.size) {
        for (const {channel} of chats) {
            const teammateId = channel.type === General.DM_CHANNEL ? getUserIdFromChannelName(currentUserId, channel.name) : '';
            if (agentIds.has(teammateId)) {
                chatIds.add(channel.id);
                startedIds.add(teammateId);
            }
        }
    }

    const newAgents = agents.
        filter((a) => !startedIds.has(a.id)).
        sort((a, b) => a.displayName.localeCompare(b.displayName));

    return {chatIds, newAgents};
};

type FilterOptions = {
    agentChatIds: Set<string>;
    categories: ChatCategory[];
    unreadIds: Set<string>;
};

export const filterChats = (chats: Chat[], filter: string, {agentChatIds, categories, unreadIds}: FilterOptions) => {
    if (filter === FILTER_AGENTS) {
        return chats.filter(({channel}) => agentChatIds.has(channel.id));
    }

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

// The dashes under a table's header, or a line across the message.
const RULE_LINE = /^[ \t|:-]*-{3}[ \t|:-]*$/gm;
const TABLE_ROW = /^[ \t]*\|(.+)\|[ \t]*$/gm;

const flattenTables = (message: string) => {
    return message.
        replace(RULE_LINE, '').
        replace(TABLE_ROW, (_, row: string) => row.split('|').map((cell) => cell.trim()).filter(Boolean).join(', '));
};

export const getPostPreview = (post: PostModel, files: PreviewFile[]): {attachment?: PreviewAttachment; text: string} => {
    // Showing the content in the list would defeat the purpose of burn-on-read.
    if (isBoRPost(post)) {
        return {attachment: 'burn_on_read', text: ''};
    }

    return {
        attachment: getAttachment(files),
        text: flattenTables(post.message.slice(0, MAX_PREVIEW_SOURCE)).slice(0, MAX_PREVIEW_LENGTH).replace(/```\w*/g, ' ').replace(/\s+/g, ' ').trim(),
    };
};
