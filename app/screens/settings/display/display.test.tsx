// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {act, fireEvent, screen} from '@testing-library/react-native';
import React from 'react';

import {savePreference} from '@actions/remote/preference';
import {renderWithIntlAndTheme} from '@test/intl-test-helper';
import TestHelper from '@test/test_helper';

import Display from './display';

jest.mock('@actions/remote/preference', () => ({savePreference: jest.fn()}));
jest.mock('@hooks/android_back_handler', () => jest.fn());
jest.mock('@context/server', () => ({useServerUrl: () => 'https://server.com'}));

describe('Display settings', () => {
    const toggleId = 'display_settings.team_members_only.toggle.toggled.false.button';

    const renderScreen = () => renderWithIntlAndTheme(
        <Display
            currentUser={TestHelper.fakeUserModel({id: 'me'})}
            hasMilitaryTimeFormat={false}
            isCRTEnabled={true}
            isCRTSwitchEnabled={true}
            isTeamMembersOnly={false}
            isThemeSwitchingEnabled={true}
        />,
    );

    it('should save the team members only setting', async () => {
        jest.mocked(savePreference).mockResolvedValue({preferences: []});
        renderScreen();
        await act(async () => fireEvent(screen.getByTestId(toggleId), 'valueChange', true));

        expect(savePreference).toHaveBeenCalledWith('https://server.com', [{
            category: 'sidebar_settings',
            name: 'mattersync_team_members_only',
            user_id: 'me',
            value: 'true',
        }]);
        expect(screen.queryByTestId(toggleId)).toBeNull();
    });

    it('should switch back when it could not be saved', async () => {
        jest.mocked(savePreference).mockResolvedValue({error: 'offline'});
        renderScreen();
        await act(async () => fireEvent(screen.getByTestId(toggleId), 'valueChange', true));

        expect(screen.getByTestId(toggleId)).toBeTruthy();
    });
});
