// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {withDatabase, withObservables} from '@nozbe/watermelondb/react';

import {observeChannel, observeChannelMembers} from '@queries/servers/channel';
import {observeCurrentUserId} from '@queries/servers/system';

import HistoryFooter from './history_footer';

import type {WithDatabaseArgs} from '@typings/database/database';

type OwnProps = {channelId: string} & WithDatabaseArgs;

const enhanced = withObservables(['channelId'], ({channelId, database}: OwnProps) => ({
    channel: observeChannel(database, channelId),
    currentUserId: observeCurrentUserId(database),
    members: observeChannelMembers(database, channelId),
}));

export default withDatabase(enhanced(HistoryFooter));
