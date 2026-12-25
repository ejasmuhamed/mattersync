// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {act, fireEvent} from '@testing-library/react-native';
import React, {type ComponentProps} from 'react';

import {updateDraftMessage, updateDraftPriority} from '@actions/local/draft';
import {PostPriorityType} from '@constants/post';
import {renderWithIntlAndTheme} from '@test/intl-test-helper';

import PrioritySuggestion from './priority_suggestion';

jest.mock('@actions/local/draft', () => ({
    updateDraftMessage: jest.fn(),
    updateDraftPriority: jest.fn(),
}));

jest.mock('@context/server', () => ({
    useServerUrl: () => 'server-url',
}));

const item = (id: string) => `autocomplete.priority_suggestion_item.${id}`;

describe('PrioritySuggestion', () => {
    const getProps = (value = '!', cursorPosition = value.length): ComponentProps<typeof PrioritySuggestion> => ({
        channelId: 'channel-id',
        cursorPosition,
        isPersistentNotificationsEnabled: true,
        isPostAcknowledgementEnabled: true,
        isPostPriorityEnabled: true,
        listStyle: {},
        onShowingChange: jest.fn(),
        persistentNotificationInterval: 5,
        postPriority: {priority: PostPriorityType.STANDARD},
        rootId: '',
        updateValue: jest.fn(),
        value,
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it.each(['!', 'Hello !', 'Hello\n!', '!urg', '!URG'])('should offer urgent for %j', (value) => {
        const props = getProps(value);
        const {getByTestId} = renderWithIntlAndTheme(<PrioritySuggestion {...props}/>);

        expect(getByTestId(item('urgent'))).toBeVisible();
        expect(props.onShowingChange).toHaveBeenLastCalledWith(true);
    });

    it.each(['', 'Hello!', 'Hello! ', '!!', '! ', '!nothing', '/remind !'])('should not show for %j', (value) => {
        const props = getProps(value);
        const {queryByTestId} = renderWithIntlAndTheme(<PrioritySuggestion {...props}/>);

        expect(queryByTestId('autocomplete.priority_suggestion.list')).toBeNull();
        expect(props.onShowingChange).toHaveBeenLastCalledWith(false);
    });

    it('should not show when the server has priorities turned off', () => {
        const {queryByTestId} = renderWithIntlAndTheme(
            <PrioritySuggestion
                {...getProps()}
                isPostPriorityEnabled={false}
            />,
        );

        expect(queryByTestId('autocomplete.priority_suggestion.list')).toBeNull();
    });

    it('should only offer what the server and the current priority allow', () => {
        const props = getProps();
        const {queryByTestId, rerender} = renderWithIntlAndTheme(<PrioritySuggestion {...props}/>);
        expect(queryByTestId(item('requested_ack'))).toBeTruthy();
        expect(queryByTestId(item('standard'))).toBeNull();
        expect(queryByTestId(item('persistent_notifications'))).toBeNull();

        rerender(
            <PrioritySuggestion
                {...props}
                isPostAcknowledgementEnabled={false}
                postPriority={{priority: PostPriorityType.URGENT}}
            />,
        );
        expect(queryByTestId(item('requested_ack'))).toBeNull();
        expect(queryByTestId(item('standard'))).toBeTruthy();
        expect(queryByTestId(item('persistent_notifications'))).toBeTruthy();
        expect(queryByTestId(`${item('urgent')}.selected`)).toBeTruthy();
    });

    it('should take the typed text out and save the priority after the message', async () => {
        const calls: string[] = [];
        jest.mocked(updateDraftMessage).mockImplementation(async () => {
            calls.push('message');
            return {};
        });
        jest.mocked(updateDraftPriority).mockImplementation(async () => {
            calls.push('priority');
            return {error: undefined};
        });
        const props = getProps('Hello !urg world', 'Hello !urg'.length);
        const {getByTestId} = renderWithIntlAndTheme(<PrioritySuggestion {...props}/>);

        await act(async () => {
            fireEvent.press(getByTestId(item('urgent')));
        });

        expect(props.updateValue).toHaveBeenCalledWith('Hello  world');
        expect(updateDraftMessage).toHaveBeenCalledWith('server-url', 'channel-id', '', 'Hello  world');
        expect(updateDraftPriority).toHaveBeenCalledWith('server-url', 'channel-id', '', {priority: PostPriorityType.URGENT});
        expect(calls).toEqual(['message', 'priority']);
    });

    it('should keep the priority when asking for an acknowledgement', async () => {
        const {getByTestId} = renderWithIntlAndTheme(
            <PrioritySuggestion
                {...getProps()}
                postPriority={{priority: PostPriorityType.URGENT}}
            />,
        );

        await act(async () => {
            fireEvent.press(getByTestId(item('requested_ack')));
        });

        expect(updateDraftPriority).toHaveBeenCalledWith('server-url', 'channel-id', '', {priority: PostPriorityType.URGENT, requested_ack: true});
    });
});
