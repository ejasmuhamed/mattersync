// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {fireEvent} from '@testing-library/react-native';
import React from 'react';

import ThreadsList from '@screens/global_threads/threads_list';
import RecentMentions from '@screens/home/recent_mentions';
import {renderWithIntlAndTheme} from '@test/intl-test-helper';

import Activity from './activity';

jest.mock('@react-navigation/native', () => ({
    ...jest.requireActual('@react-navigation/native'),
    useIsFocused: () => true,
    useRoute: () => ({params: undefined}),
}));
jest.mock('@hooks/android_home_tab_back_handler', () => jest.fn());
jest.mock('@hooks/team_switch', () => ({useTeamSwitch: () => false}));
jest.mock('@hooks/mark_all_threads_as_read', () => ({useMarkAllThreadsAsRead: () => jest.fn()}));
jest.mock('@screens/global_threads/threads_list', () => ({__esModule: true, default: jest.fn()}));
jest.mock('@screens/home/recent_mentions', () => ({__esModule: true, default: jest.fn()}));
jest.mocked(ThreadsList).mockImplementation((props: object) => React.createElement('ThreadsList', {...props, testID: 'threads'}));
jest.mocked(RecentMentions).mockImplementation(() => React.createElement('RecentMentions', {testID: 'mentions'}));

const MARK_ALL = 'global_threads.threads_list.header.mark_all_as_read.button';

describe('Activity', () => {
    const baseProps = {isCRTEnabled: true, teamId: 'team-id', unreadCount: 0};

    it('should start on all threads and switch between the filters', () => {
        const {getByTestId, queryByTestId} = renderWithIntlAndTheme(<Activity {...baseProps}/>);
        expect(getByTestId('threads').props.tab).toBe('all');

        fireEvent.press(getByTestId('activity.filter.unreads'));
        expect(getByTestId('threads').props.tab).toBe('unreads');

        fireEvent.press(getByTestId('activity.filter.mentions'));
        expect(getByTestId('mentions')).toBeOnTheScreen();
        expect(queryByTestId('threads')).toBeNull();
        expect(queryByTestId(MARK_ALL)).toBeNull();
    });

    it('should show the unread count and only allow marking as read when there is any', () => {
        const {getByTestId, getByText, rerender} = renderWithIntlAndTheme(<Activity {...baseProps}/>);
        expect(getByText('Unread')).toBeOnTheScreen();
        expect(getByTestId(MARK_ALL)).toBeDisabled();

        rerender(
            <Activity
                {...baseProps}
                unreadCount={3}
            />,
        );
        expect(getByText('Unread 3')).toBeOnTheScreen();
        expect(getByTestId(MARK_ALL)).toBeEnabled();
    });

    it('should only show mentions when collapsed threads are off', () => {
        const {getByTestId, queryByTestId} = renderWithIntlAndTheme(
            <Activity
                {...baseProps}
                isCRTEnabled={false}
            />,
        );
        expect(getByTestId('mentions')).toBeOnTheScreen();
        expect(queryByTestId('activity.filter.all')).toBeNull();
    });
});
