// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {fireEvent} from '@testing-library/react-native';
import React from 'react';

import {updateThreadFollowing} from '@actions/remote/thread';
import {renderWithIntl} from '@test/intl-test-helper';

import ThreadFollowButton from './thread_follow_button';

jest.mock('@actions/remote/thread', () => ({
    updateThreadFollowing: jest.fn(),
}));

jest.mock('@context/server', () => ({
    useServerUrl: () => 'server-url',
}));

describe('ThreadFollowButton', () => {
    const baseProps = {isFollowing: false, teamId: 'team-id', threadId: 'thread-id'};

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should follow the thread when it is not followed', () => {
        const {getByTestId} = renderWithIntl(<ThreadFollowButton {...baseProps}/>);

        const button = getByTestId('thread.follow_thread.button');
        expect(button.props.accessibilityLabel).toBe('Follow Thread');

        fireEvent.press(button);
        expect(updateThreadFollowing).toHaveBeenCalledWith('server-url', 'team-id', 'thread-id', true, false);
    });

    it('should unfollow the thread when it is followed', () => {
        const {getByTestId} = renderWithIntl(
            <ThreadFollowButton
                {...baseProps}
                isFollowing={true}
            />,
        );

        const button = getByTestId('thread.following_thread.button');
        expect(button.props.accessibilityLabel).toBe('Unfollow Thread');

        fireEvent.press(button);
        expect(updateThreadFollowing).toHaveBeenCalledWith('server-url', 'team-id', 'thread-id', false, false);
    });

    it('should render nothing without a thread', () => {
        const {queryByTestId} = renderWithIntl(
            <ThreadFollowButton
                {...baseProps}
                threadId=''
            />,
        );

        expect(queryByTestId('thread.follow_thread.button')).toBeNull();
    });
});
