// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {of as of$, type Subscription} from 'rxjs';

import {syncTeamMembers} from '@actions/remote/team_members';
import DatabaseManager from '@database/manager';
import NetworkManager from '@managers/network_manager';
import TestHelper from '@test/test_helper';

import {observeTeamChats, type TeamChatListData} from './observe_team_chats';

import type {Chat} from './helpers';
import type {ChatListData} from './observe_chats';
import type ServerDataOperator from '@database/operator/server_data_operator';

const serverUrl = 'https://team-chats.test.com';
const teamId = 'team1';

const chat = (id: string, type: ChannelType, name = id) => ({channel: TestHelper.fakeChannelModel({id, type, name}), lastPostAt: 1}) as Chat;

const data: ChatListData = {
    chats: [
        chat('town', 'O'),
        chat('self', 'D', 'me__me'),
        chat('dm_member', 'D', 'me__member'),
        chat('dm_outsider', 'D', 'outsider__me'),
        chat('dm_bot', 'D', 'bot__me'),
        chat('gm_mixed', 'G'),
        chat('gm_outsiders', 'G'),
    ],
    categories: [],
    unreadIds: new Set(['town', 'dm_member', 'dm_outsider']),
};

describe('observeTeamChats', () => {
    let operator: ServerDataOperator;
    let latest: TeamChatListData;
    let subscription: Subscription;
    let members: string[];
    const getTeamMembersByIds = jest.fn(async (id: string, userIds: string[]) => userIds.filter((u) => members.includes(u)).map((user_id) => ({team_id: id, user_id, roles: '', delete_at: 0})));

    const shown = () => latest.chats.map((c) => c.channel.id);

    beforeEach(async () => {
        await DatabaseManager.init([serverUrl]);
        operator = DatabaseManager.serverDatabases[serverUrl]!.operator;
        jest.spyOn(NetworkManager, 'getClient').mockReturnValue({getTeamMembersByIds} as unknown as ReturnType<typeof NetworkManager.getClient>);
        members = ['member'];
        await operator.handleUsers({users: [TestHelper.fakeUser({id: 'bot', username: 'bot', is_bot: true})], prepareRecordsOnly: false});
        await operator.handleChannelMembership({
            channelMemberships: [['gm_mixed', 'me'], ['gm_mixed', 'member'], ['gm_mixed', 'outsider'], ['gm_outsiders', 'me'], ['gm_outsiders', 'outsider']].
                map(([channel_id, user_id]) => ({id: `${channel_id}-${user_id}`, channel_id, user_id}) as ChannelMembership),
            prepareRecordsOnly: false,
        });
        subscription = observeTeamChats(operator.database, 'me', teamId, of$(data)).subscribe((d) => {
            latest = d;
        });
        await TestHelper.wait(50);
    });

    afterEach(async () => {
        subscription.unsubscribe();
        jest.mocked(NetworkManager.getClient).mockRestore();
        await DatabaseManager.destroyServerDatabase(serverUrl);
    });

    it('should show everyone until the members of the team are known, then only them, and follow changes', async () => {
        expect(shown()).toHaveLength(data.chats.length);
        expect(latest.peopleIds).toEqual(['bot', 'member', 'outsider']);

        expect(await syncTeamMembers(serverUrl, teamId, latest.peopleIds)).toEqual({});
        await TestHelper.wait(50);
        expect(shown()).toEqual(['town', 'self', 'dm_member', 'dm_bot', 'gm_mixed']);
        expect([...latest.unreadIds]).toEqual(['town', 'dm_member']);

        members = ['outsider'];
        await syncTeamMembers(serverUrl, teamId, latest.peopleIds);
        await TestHelper.wait(50);
        expect(shown()).toEqual(['town', 'self', 'dm_outsider', 'dm_bot', 'gm_mixed', 'gm_outsiders']);

        // A failed request must not hide anyone
        getTeamMembersByIds.mockRejectedValueOnce(new Error('offline'));
        expect((await syncTeamMembers(serverUrl, teamId, latest.peopleIds)).error).toBeTruthy();
        await TestHelper.wait(50);
        expect(shown()).toContain('dm_outsider');
    });
});
