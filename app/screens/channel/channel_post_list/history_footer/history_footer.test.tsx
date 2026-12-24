// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {type ComponentProps, useLayoutEffect} from 'react';
import {ActivityIndicator} from 'react-native';

import {fetchProfilesInChannel} from '@actions/remote/user';
import {General} from '@constants';
import {useServerUrl} from '@context/server';
import EphemeralStore from '@store/ephemeral_store';
import {act, renderWithIntlAndTheme} from '@test/intl-test-helper';
import TestHelper from '@test/test_helper';

import HistoryFooter from './history_footer';

jest.mock('@actions/remote/user');
jest.mock('@context/server');

const serverUrl = 'https://server.test';
const channel = TestHelper.fakeChannelModel({id: 'channel-id', type: General.OPEN_CHANNEL});
const directChannel = TestHelper.fakeChannelModel({id: 'channel-id', type: General.DM_CHANNEL});
const me = TestHelper.fakeChannelMembershipModel({userId: 'me'});
const other = TestHelper.fakeChannelMembershipModel({userId: 'other'});

const getProps = (overwrite: Partial<ComponentProps<typeof HistoryFooter>> = {}) => ({
    channel,
    currentUserId: 'me',
    members: [me],
    ...overwrite,
});

// Layout effects run after the render and before passive effects, so this ends the load
// exactly between the footer reading the store and subscribing to its events.
const StopLoadingBeforeSubscribe = () => {
    useLayoutEffect(() => {
        EphemeralStore.stopLoadingMessagesForChannel(serverUrl, channel.id);
    }, []);
    return null;
};

describe('HistoryFooter', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        jest.clearAllMocks();
        jest.mocked(useServerUrl).mockReturnValue(serverUrl);
    });

    afterEach(() => {
        EphemeralStore.stopLoadingMessagesForChannel(serverUrl, channel.id);
        jest.useRealTimers();
    });

    it('should not show a spinner when the load ends before it subscribes', () => {
        EphemeralStore.addLoadingMessagesForChannel(serverUrl, channel.id);

        const {UNSAFE_root} = renderWithIntlAndTheme(
            <>
                <HistoryFooter {...getProps()}/>
                <StopLoadingBeforeSubscribe/>
            </>,
        );
        act(() => {
            jest.advanceTimersByTime(600);
        });

        expect(UNSAFE_root.findAllByType(ActivityIndicator)).toHaveLength(0);
    });

    it('should show a spinner only while messages load', () => {
        EphemeralStore.addLoadingMessagesForChannel(serverUrl, channel.id);

        const {UNSAFE_root} = renderWithIntlAndTheme(<HistoryFooter {...getProps()}/>);
        act(() => {
            jest.advanceTimersByTime(600);
        });
        expect(UNSAFE_root.findAllByType(ActivityIndicator)).toHaveLength(1);

        act(() => {
            EphemeralStore.stopLoadingMessagesForChannel(serverUrl, channel.id);
        });
        expect(UNSAFE_root.findAllByType(ActivityIndicator)).toHaveLength(0);
    });

    it('should fetch the other people in a direct chat only when they are missing', () => {
        renderWithIntlAndTheme(<HistoryFooter {...getProps({channel: directChannel})}/>);
        expect(fetchProfilesInChannel).toHaveBeenCalledTimes(1);
        expect(fetchProfilesInChannel).toHaveBeenCalledWith(serverUrl, directChannel.id, 'me', undefined, false);

        jest.clearAllMocks();
        renderWithIntlAndTheme(<HistoryFooter {...getProps({channel: directChannel, members: [me, other]})}/>);
        renderWithIntlAndTheme(<HistoryFooter {...getProps()}/>);
        expect(fetchProfilesInChannel).not.toHaveBeenCalled();
    });
});
