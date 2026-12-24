// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {act, fireEvent} from '@testing-library/react-native';
import React, {type ComponentProps} from 'react';

import {handleTeamChange} from '@actions/remote/team';
import {SYSTEM_IDENTIFIERS} from '@constants/database';
import {getServer} from '@queries/app/servers';
import {dismissBottomSheet} from '@screens/navigation';
import {renderWithEverything} from '@test/intl-test-helper';
import TestHelper from '@test/test_helper';
import {confirmLeaveTeam, openJoinTeamModal} from '@utils/team_menu';

import TeamMenu from './index';

import type ServerDataOperator from '@database/operator/server_data_operator';
import type {Database} from '@nozbe/watermelondb';

jest.mock('@gorhom/bottom-sheet', () => ({
    BottomSheetScrollView: require('react-native').ScrollView,
}));

jest.mock('@actions/remote/team', () => ({
    handleTeamChange: jest.fn(),
}));

jest.mock('@screens/home/channel_list/servers/servers_list/server_item', () => jest.fn(() => null));

jest.mock('@screens/navigation', () => ({
    dismissBottomSheet: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@utils/team_menu', () => ({
    openJoinTeamModal: jest.fn(),
    confirmLeaveTeam: jest.fn(),
}));

const serverUrl = 'http://www.someserverurl.com';

function getBaseProps(overrides: Partial<ComponentProps<typeof TeamMenu>> = {}): ComponentProps<typeof TeamMenu> {
    return {
        canJoinOtherTeams: true,
        hasMoreThanOneTeam: true,
        currentTeamId: 'team-id',
        currentTeamDisplayName: 'My Team',
        servers: [],
        ...overrides,
    };
}

describe('TeamMenu', () => {
    let database: Database;
    let operator: ServerDataOperator;

    beforeAll(async () => {
        const server = await TestHelper.setupServerDatabase(serverUrl);
        database = server.database;
        operator = server.operator;
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders both rows when both flags are true', () => {
        const {getByTestId} = renderWithEverything(
            <TeamMenu {...getBaseProps()}/>,
            {database, serverUrl},
        );

        expect(getByTestId('team_menu.join_another_team')).toBeTruthy();
        expect(getByTestId('team_menu.leave_team')).toBeTruthy();
    });

    it('hides the join row when canJoinOtherTeams is false', () => {
        const {queryByTestId, getByTestId} = renderWithEverything(
            <TeamMenu {...getBaseProps({canJoinOtherTeams: false})}/>,
            {database, serverUrl},
        );

        expect(queryByTestId('team_menu.join_another_team')).toBeNull();
        expect(getByTestId('team_menu.leave_team')).toBeTruthy();
    });

    it('hides the leave row when hasMoreThanOneTeam is false', () => {
        const {queryByTestId, getByTestId} = renderWithEverything(
            <TeamMenu {...getBaseProps({hasMoreThanOneTeam: false})}/>,
            {database, serverUrl},
        );

        expect(getByTestId('team_menu.join_another_team')).toBeTruthy();
        expect(queryByTestId('team_menu.leave_team')).toBeNull();
    });

    it('dismisses the sheet and opens the join modal when Join is pressed', async () => {
        const {getByTestId} = renderWithEverything(
            <TeamMenu {...getBaseProps()}/>,
            {database, serverUrl},
        );

        await act(async () => {
            fireEvent.press(getByTestId('team_menu.join_another_team'));
        });

        expect(dismissBottomSheet).toHaveBeenCalledTimes(1);
        expect(openJoinTeamModal).toHaveBeenCalledTimes(1);
    });

    it('dismisses the sheet and shows the leave confirmation when Leave is pressed', async () => {
        const {getByTestId} = renderWithEverything(
            <TeamMenu {...getBaseProps()}/>,
            {database, serverUrl},
        );

        await act(async () => {
            fireEvent.press(getByTestId('team_menu.leave_team'));
        });

        expect(dismissBottomSheet).toHaveBeenCalledTimes(1);
        expect(confirmLeaveTeam).toHaveBeenCalledTimes(1);
        const [, passedServerUrl, teamId, displayName] = (confirmLeaveTeam as jest.Mock).mock.calls[0];
        expect(passedServerUrl).toBe(serverUrl);
        expect(teamId).toBe('team-id');
        expect(displayName).toBe('My Team');
    });

    it('shows servers and the add button only when there are servers to choose from', async () => {
        const server = await getServer(serverUrl);
        const {getByText, queryByTestId, rerender} = renderWithEverything(<TeamMenu {...getBaseProps()}/>, {database, serverUrl});
        expect(queryByTestId('team_menu.add_server')).toBeNull();

        rerender(<TeamMenu {...getBaseProps({servers: [server!]})}/>);
        expect(getByText('Servers')).toBeTruthy();
        expect(getByText('Teams')).toBeTruthy();
        expect(queryByTestId('team_menu.add_server')).toBeTruthy();
    });

    describe('switching teams', () => {
        beforeAll(async () => {
            const teams = [
                TestHelper.fakeTeam({id: 'team-id', display_name: 'My Team'}),
                TestHelper.fakeTeam({id: 'other-team-id', display_name: 'Other Team'}),
            ];
            await operator.handleTeam({teams, prepareRecordsOnly: false});
            await operator.handleMyTeam({myTeams: teams.map(({id}) => ({id, roles: 'team_user'})), prepareRecordsOnly: false});
            await operator.handleSystem({
                systems: [{id: SYSTEM_IDENTIFIERS.CURRENT_TEAM_ID, value: 'team-id'}],
                prepareRecordsOnly: false,
            });
        });

        it('lists the teams with the current one checked', async () => {
            const {findByTestId, queryByTestId} = renderWithEverything(<TeamMenu {...getBaseProps()}/>, {database, serverUrl});

            expect(await findByTestId('team_menu.team.other-team-id')).toBeTruthy();
            expect(await findByTestId('team_menu.team.team-id.selected')).toBeTruthy();
            expect(queryByTestId('team_menu.team.other-team-id.selected')).toBeNull();
        });

        it('closes the sheet and switches when another team is pressed', async () => {
            const {findByTestId} = renderWithEverything(<TeamMenu {...getBaseProps()}/>, {database, serverUrl});
            const row = await findByTestId('team_menu.team.other-team-id');

            await act(async () => {
                fireEvent.press(row);
            });

            expect(dismissBottomSheet).toHaveBeenCalledTimes(1);
            expect(handleTeamChange).toHaveBeenCalledWith(serverUrl, 'other-team-id');
        });

        it('only closes the sheet when the current team is pressed', async () => {
            const {findByTestId} = renderWithEverything(<TeamMenu {...getBaseProps()}/>, {database, serverUrl});
            const row = await findByTestId('team_menu.team.team-id');

            await act(async () => {
                fireEvent.press(row);
            });

            expect(dismissBottomSheet).toHaveBeenCalledTimes(1);
            expect(handleTeamChange).not.toHaveBeenCalled();
        });
    });
});
