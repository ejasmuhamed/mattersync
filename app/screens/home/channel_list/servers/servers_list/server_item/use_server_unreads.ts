// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useEffect, useRef, useState} from 'react';

import {subscribeServerUnreadAndMentions, type UnreadObserverArgs} from '@database/subscription/unreads';

import type ServersModel from '@typings/database/models/app/servers';
import type {Subscription} from 'rxjs';

type ServerUnreads = {
    isUnread: boolean;
    mentions: number;
}

/** The unreads of a server the user is logged in to but not looking at. */
export const useServerUnreads = (server: ServersModel, isActive: boolean) => {
    const [unreads, setUnreads] = useState<ServerUnreads>({isUnread: false, mentions: 0});
    const subscription = useRef<Subscription | undefined>(undefined);

    const unreadsSubscription = ({myChannels, settings, threadMentionCount, threadUnreads}: UnreadObserverArgs) => {
        let mentions = 0;
        let isUnread = Boolean(threadUnreads);
        for (const myChannel of myChannels) {
            const isMuted = settings?.[myChannel.id]?.mark_unread === 'mention';
            mentions += isMuted ? 0 : myChannel.mentionsCount;
            isUnread = isUnread || (myChannel.isUnread && !isMuted);
        }
        mentions += threadMentionCount;

        setUnreads({isUnread, mentions});
    };

    useEffect(() => {
        if (!isActive) {
            if (server.lastActiveAt && !subscription.current) {
                subscription.current = subscribeServerUnreadAndMentions(server.url, unreadsSubscription);
            } else if (!server.lastActiveAt) {
                subscription.current?.unsubscribe();
                subscription.current = undefined;
                setUnreads({isUnread: false, mentions: 0});
            }
        }

        return () => {
            subscription.current?.unsubscribe();
            subscription.current = undefined;
        };
    }, [server.lastActiveAt, isActive, server.url]);

    return unreads;
};
