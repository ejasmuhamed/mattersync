// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {withDatabase, withObservables} from '@nozbe/watermelondb/react';
import {of as of$} from 'rxjs';
import {distinctUntilChanged, switchMap} from 'rxjs/operators';

import {INITIAL_PRIORITY} from '@constants/post';
import {observeFirstDraft, queryDraft} from '@queries/servers/drafts';
import {observeIsPostAcknowledgementsEnabled, observeIsPostPriorityEnabled, observePersistentNotificationsEnabled} from '@queries/servers/post';
import {observeConfigIntValue} from '@queries/servers/system';

import PrioritySuggestion from './priority_suggestion';

import type {WithDatabaseArgs} from '@typings/database/database';

type OwnProps = WithDatabaseArgs & {
    channelId: string;
    rootId?: string;
}

const enhanced = withObservables(['channelId', 'rootId'], ({database, channelId, rootId = ''}: OwnProps) => ({
    isPostPriorityEnabled: observeIsPostPriorityEnabled(database),
    isPostAcknowledgementEnabled: observeIsPostAcknowledgementsEnabled(database),
    isPersistentNotificationsEnabled: observePersistentNotificationsEnabled(database),
    persistentNotificationInterval: observeConfigIntValue(database, 'PersistentNotificationIntervalMinutes'),
    postPriority: queryDraft(database, channelId, rootId).observeWithColumns(['metadata']).pipe(
        switchMap(observeFirstDraft),
        switchMap((draft) => of$(draft?.metadata?.priority || INITIAL_PRIORITY)),
        distinctUntilChanged(),
    ),
}));

export default withDatabase(enhanced(PrioritySuggestion));
