// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import DatabaseManager from '@database/manager';
import {queryTeamMemberships} from '@queries/servers/team';
import CheckedTeamMembersStore from '@store/checked_team_members_store';

import {getTeamMembersByIds} from './team';

const MAX_USERS_PER_REQUEST = 200;

/** Stores which of the given people belong to the team, and forgets the ones who no longer do. */
export const syncTeamMembers = async (serverUrl: string, teamId: string, userIds: string[]) => {
    try {
        const {database, operator} = DatabaseManager.getServerDatabaseAndOperator(serverUrl);
        const requests = [];
        for (let i = 0; i < userIds.length; i += MAX_USERS_PER_REQUEST) {
            requests.push(getTeamMembersByIds(serverUrl, teamId, userIds.slice(i, i + MAX_USERS_PER_REQUEST), true));
        }

        const results = await Promise.all(requests);
        const failed = results.find((r) => r.error);
        if (failed) {
            return {error: failed.error};
        }

        const members = results.flatMap((r) => r.members).filter((m) => !m.delete_at);
        const memberIds = new Set(members.map((m) => m.user_id));
        const stored = await queryTeamMemberships(database, teamId, userIds).fetch();
        const models = stored.filter((m) => !memberIds.has(m.userId)).map((m) => m.prepareDestroyPermanently());
        if (members.length) {
            models.push(...await operator.handleTeamMemberships({teamMemberships: members, prepareRecordsOnly: true}));
        }
        if (models.length) {
            await operator.batchRecords(models, 'syncTeamMembers');
        }

        CheckedTeamMembersStore.setChecked(serverUrl, teamId);
        return {};
    } catch (error) {
        return {error};
    }
};
