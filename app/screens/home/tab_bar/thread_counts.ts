// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {withObservables} from '@nozbe/watermelondb/react';
import {switchMap} from 'rxjs/operators';

import {observeCurrentTeamId} from '@queries/servers/system';
import {observeUnreadsAndMentions} from '@queries/servers/thread';

import type {WithDatabaseArgs} from '@typings/database/database';

/**
 * Threads that the Activity tab lists. That tab shows their mentions on its own badge, so the Chats
 * tab leaves the same ones out of its count.
 */
export const withThreadCounts = withObservables([], ({database}: WithDatabaseArgs) => ({
    threadCounts: observeCurrentTeamId(database).pipe(
        switchMap((teamId) => observeUnreadsAndMentions(database, {teamId, includeDmGm: true})),
    ),
}));
