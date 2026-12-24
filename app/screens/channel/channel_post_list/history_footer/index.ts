// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {withDatabase, withObservables} from '@nozbe/watermelondb/react';
import {combineLatest} from 'rxjs';
import {switchMap} from 'rxjs/operators';

import {RenderPermissionAction} from '@constants/access_control';
import {withServerUrl} from '@context/server';
import {observeChannel, observeChannelMembers, observeMyChannelRoles} from '@queries/servers/channel';
import {observeChannelActionDenied} from '@queries/servers/render_permissions';
import {queryRolesByNames} from '@queries/servers/role';
import {observeCurrentUserId} from '@queries/servers/system';
import {observeCurrentUserRoles} from '@queries/servers/user';

import HistoryFooter from './history_footer';

import type {WithDatabaseArgs} from '@typings/database/database';

type OwnProps = {channelId: string; serverUrl: string} & WithDatabaseArgs;

const splitRoles = (roles: Array<string | undefined>) => roles.flatMap((value) => value?.split(' ') ?? []);

const enhanced = withObservables(['channelId'], ({channelId, database, serverUrl}: OwnProps) => ({
    channel: observeChannel(database, channelId),
    currentUserId: observeCurrentUserId(database),
    managementDenied: observeChannelActionDenied(database, serverUrl, channelId, RenderPermissionAction.ChannelManagementAccess),
    members: observeChannelMembers(database, channelId),
    roles: combineLatest([observeCurrentUserRoles(database), observeMyChannelRoles(database, channelId)]).pipe(
        switchMap((roles) => queryRolesByNames(database, splitRoles(roles)).observeWithColumns(['permissions'])),
    ),
}));

export default withDatabase(withServerUrl(enhanced(HistoryFooter)));
