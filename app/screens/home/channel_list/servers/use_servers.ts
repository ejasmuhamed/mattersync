// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useRef, useState} from 'react';
import {useIntl} from 'react-intl';

import {useServerUrl} from '@context/server';
import {subscribeAllServers} from '@database/subscription/servers';
import {subscribeUnreadAndMentionsByServer, type UnreadObserverArgs} from '@database/subscription/unreads';
import useDidMount from '@hooks/did_mount';
import {sortServersByDisplayName} from '@utils/server';

import type ServersModel from '@typings/database/models/app/servers';
import type {UnreadMessages, UnreadSubscription} from '@typings/database/subscriptions';

/** All the servers by name, and the unreads of the ones the user is not looking at. */
export const useServers = () => {
    const intl = useIntl();
    const currentServerUrl = useServerUrl();
    const [servers, setServers] = useState<ServersModel[]>([]);
    const [total, setTotal] = useState<UnreadMessages>({mentions: 0, unread: false});
    const subscriptionsRef = useRef<Map<string, UnreadSubscription>>(new Map());

    const updateTotal = () => {
        let unread = false;
        let mentions = 0;
        subscriptionsRef.current.forEach((value) => {
            unread = unread || value.unread;
            mentions += value.mentions;
        });
        setTotal({mentions, unread});
    };

    const unreadsSubscription = (serverUrl: string, {myChannels, settings, threadMentionCount, threadUnreads}: UnreadObserverArgs) => {
        const unreads = subscriptionsRef.current.get(serverUrl);
        if (unreads) {
            let mentions = 0;
            let unread = Boolean(threadUnreads);
            for (const myChannel of myChannels) {
                const isMuted = settings?.[myChannel.id]?.mark_unread === 'mention';
                mentions += isMuted ? 0 : myChannel.mentionsCount;
                unread = unread || (myChannel.isUnread && !isMuted);
            }

            unreads.mentions = mentions + threadMentionCount;
            unreads.unread = unread;
            subscriptionsRef.current.set(serverUrl, unreads);
            updateTotal();
        }
    };

    const serversObserver = async (allServers: ServersModel[]) => {
        setServers(sortServersByDisplayName(allServers, intl));

        // unsubscribe mentions from servers that were removed
        const allUrls = new Set(allServers.map((s) => s.url));
        const subscriptionsToRemove = [...subscriptionsRef.current].filter(([key]) => !allUrls.has(key));
        for (const [key, map] of subscriptionsToRemove) {
            map.subscription?.unsubscribe();
            subscriptionsRef.current.delete(key);
            updateTotal();
        }

        for (const server of allServers) {
            const {lastActiveAt, url} = server;
            if (lastActiveAt && (url !== currentServerUrl) && !subscriptionsRef.current.has(url)) {
                const unreads: UnreadSubscription = {
                    mentions: 0,
                    unread: false,
                };
                subscriptionsRef.current.set(url, unreads);
                unreads.subscription = subscribeUnreadAndMentionsByServer(url, unreadsSubscription);
            } else if ((!lastActiveAt || (url === currentServerUrl)) && subscriptionsRef.current.has(url)) {
                subscriptionsRef.current.get(url)?.subscription?.unsubscribe();
                subscriptionsRef.current.delete(url);
                updateTotal();
            }
        }
    };

    useDidMount(() => {
        const subscriptions = subscriptionsRef.current;
        const subscription = subscribeAllServers(serversObserver);

        return () => {
            subscription?.unsubscribe();
            subscriptions.forEach((unreads) => {
                unreads.subscription?.unsubscribe();
            });
            subscriptions.clear();
        };
    });

    return {servers, total};
};
