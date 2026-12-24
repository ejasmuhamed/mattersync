// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {Q, type Database} from '@nozbe/watermelondb';
import {withDatabase, withObservables} from '@nozbe/watermelondb/react';
import React from 'react';
import {combineLatest, of as of$} from 'rxjs';
import {distinctUntilChanged, map, switchMap} from 'rxjs/operators';

import {observeChannelsWithCalls} from '@calls/state';
import {MM_TABLES} from '@constants/database';
import {withServerUrl} from '@context/server';
import {observeIsMutedSetting, observeMyChannel} from '@queries/servers/channel';
import {queryDraft} from '@queries/servers/drafts';
import {queryFilesForPost} from '@queries/servers/file';
import {observePostAuthor} from '@queries/servers/post';
import {observeConfigBooleanValue} from '@queries/servers/system';
import {observeIsCRTEnabled} from '@queries/servers/thread';
import {observeTeammateNameDisplay} from '@queries/servers/user';
import {postUserDisplayName} from '@utils/post';

import {getPostPreview} from '../helpers';

import ChatItem from './chat_item';

import type {WithDatabaseArgs} from '@typings/database/database';
import type ChannelModel from '@typings/database/models/servers/channel';
import type PostModel from '@typings/database/models/servers/post';

type EnhanceProps = WithDatabaseArgs & {
    channel: ChannelModel;
    serverUrl: string;
};

const observeLastPost = (database: Database, channelId: string) => observeIsCRTEnabled(database).pipe(
    switchMap((isCRTEnabled) => {
        const clauses: Q.Clause[] = [
            Q.where('channel_id', channelId),
            Q.where('delete_at', 0),
            Q.where('type', Q.notLike('system_%')),
        ];
        if (isCRTEnabled) {
            clauses.push(Q.where('root_id', ''));
        }
        return database.get<PostModel>(MM_TABLES.SERVER.POST).query(
            ...clauses,
            Q.sortBy('create_at', Q.desc),
            Q.take(1),
        ).observeWithColumns(['message', 'update_at']);
    }),
    map((posts) => posts[0] as PostModel | undefined),
);

const observePreview = (database: Database, post: PostModel) => combineLatest([
    queryFilesForPost(database, post.id).observe(),
    post.userId ? observePostAuthor(database, post) : of$(undefined),
    observeTeammateNameDisplay(database),
    observeConfigBooleanValue(database, 'EnablePostUsernameOverride'),
]).pipe(
    map(([files, author, nameDisplay, canOverrideName]) => ({
        ...getPostPreview(post, files),
        authorId: post.userId,
        authorName: postUserDisplayName(post, author, nameDisplay, canOverrideName),
        isPending: post.pendingPostId === post.id,
    })),
);

const enhance = withObservables(['channel'], ({channel, database, serverUrl}: EnhanceProps) => {
    const myChannel = observeMyChannel(database, channel.id);

    const preview = observeLastPost(database, channel.id).pipe(
        switchMap((post) => (post ? observePreview(database, post) : of$(undefined))),
    );

    return {
        channel: channel.observe(),
        preview,
        draft: queryDraft(database, channel.id).observeWithColumns(['message']).pipe(
            map((drafts) => drafts[0]?.message ?? ''),
            distinctUntilChanged(),
        ),
        isMuted: observeIsMutedSetting(database, channel.id).pipe(distinctUntilChanged()),
        isUnread: myChannel.pipe(map((mc) => Boolean(mc?.isUnread)), distinctUntilChanged()),
        mentionsCount: myChannel.pipe(map((mc) => mc?.mentionsCount ?? 0), distinctUntilChanged()),
        messageCount: myChannel.pipe(map((mc) => mc?.messageCount ?? 0), distinctUntilChanged()),
        hasCall: observeChannelsWithCalls(serverUrl).pipe(
            map((calls) => Boolean(calls[channel.id])),
            distinctUntilChanged(),
        ),
    };
});

export default React.memo(withDatabase(withServerUrl(enhance(ChatItem))));
