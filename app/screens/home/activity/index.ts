// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {withDatabase, withObservables} from '@nozbe/watermelondb/react';
import {switchMap} from 'rxjs/operators';

import {observeCurrentTeamId} from '@queries/servers/system';
import {observeIsCRTEnabled, queryThreadsInTeam} from '@queries/servers/thread';

import Activity from './activity';

import type {WithDatabaseArgs} from '@typings/database/database';

const enhanced = withObservables([], ({database}: WithDatabaseArgs) => {
    const teamId = observeCurrentTeamId(database);

    return {
        isCRTEnabled: observeIsCRTEnabled(database),
        teamId,
        unreadCount: teamId.pipe(
            switchMap((id) => queryThreadsInTeam(database, id, {onlyUnreads: true, hasReplies: true, isFollowing: true}).observeCount(false)),
        ),
    };
});

export default withDatabase(enhanced(Activity));
