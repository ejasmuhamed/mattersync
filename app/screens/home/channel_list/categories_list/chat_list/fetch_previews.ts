// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {fetchPostsForChannel} from '@actions/remote/post';
import DatabaseManager from '@database/manager';
import {getRecentPostsInChannel} from '@queries/servers/post';
import {getConfig} from '@queries/servers/system';
import {isZeroPersistenceConfig} from '@utils/config';
import {getFullErrorMessage} from '@utils/errors';
import {logDebug} from '@utils/log';

import type {Chat} from './helpers';

// Only the chats someone is likely to see first; the rest load when they are opened.
const MAX_PREVIEWS = 20;

const requested = new Set<string>();

/**
 * The app only downloads messages of unread and opened channels, so the most recent chats
 * can miss the message to preview. Loads them one at a time, once per app run.
 */
export const fetchMissingPreviews = async (serverUrl: string, chats: Chat[], isCancelled: () => boolean) => {
    try {
        const {database} = DatabaseManager.getServerDatabaseAndOperator(serverUrl);
        if (isZeroPersistenceConfig(await getConfig(database))) {
            return;
        }

        for (const {channel} of chats.slice(0, MAX_PREVIEWS)) {
            if (isCancelled()) {
                return;
            }

            const key = `${serverUrl}:${channel.id}`;
            if (requested.has(key)) {
                continue;
            }
            requested.add(key);

            // One request at a time so the list never competes with the channel being opened.
            // eslint-disable-next-line no-await-in-loop
            const posts = await getRecentPostsInChannel(database, channel.id);
            if (posts.length) {
                continue;
            }

            // eslint-disable-next-line no-await-in-loop
            const {error} = await fetchPostsForChannel(serverUrl, channel.id);
            if (error) {
                requested.delete(key);
                logDebug('fetchMissingPreviews stopped', getFullErrorMessage(error));
                return;
            }
        }
    } catch (error) {
        logDebug('error on fetchMissingPreviews', getFullErrorMessage(error));
    }
};
