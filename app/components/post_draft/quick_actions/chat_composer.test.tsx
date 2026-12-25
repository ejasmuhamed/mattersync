// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {type ComponentProps} from 'react';
import {Text} from 'react-native';

import {useCurrentCall} from '@calls/state';
import {Screens} from '@constants';
import {renderWithIntlAndTheme} from '@test/intl-test-helper';

import QuickActions from './quick_actions';

jest.mock('@calls/state', () => ({
    ...jest.requireActual('@calls/state'),
    useCurrentCall: jest.fn(),
}));

describe('ChatComposer', () => {
    const composer = {
        input: <Text testID='input'>{'input'}</Text>,
        sendAction: <Text testID='send'>{'send'}</Text>,
        canSend: false,
        showExtras: false,
    };
    const baseProps: ComponentProps<typeof QuickActions> = {
        testID: 'actions',
        canUploadFiles: true,
        fileCount: 0,
        isAgentsEnabled: false,
        isBoREnabled: false,
        maxFileCount: 10,
        value: '',
        updateValue: jest.fn(),
        addFiles: jest.fn(),
        focus: jest.fn(),
        location: Screens.CHANNEL,
        composer,
    };

    beforeEach(() => {
        jest.mocked(useCurrentCall).mockReturnValue(null);
    });

    it('should show the microphone instead of send when the draft is empty', () => {
        const {getByTestId, queryByTestId} = renderWithIntlAndTheme(<QuickActions {...baseProps}/>);

        expect(getByTestId('input')).toBeVisible();
        expect(getByTestId('actions.voice_message_action')).toBeVisible();
        expect(queryByTestId('send')).toBeNull();
    });

    it.each([
        ['there is text', {value: 'hello'}],
        ['there are files', {fileCount: 1}],
    ])('should show send and keep the voice action mounted when %s', (_, props) => {
        const {getByTestId, rerender} = renderWithIntlAndTheme(<QuickActions {...baseProps}/>);
        const options = {includeHiddenElements: true};
        const voiceAction = getByTestId('actions.voice_message_action');

        rerender(
            <QuickActions
                {...baseProps}
                {...props}
            />,
        );

        expect(getByTestId('send')).toBeVisible();
        expect(getByTestId('actions.voice_message_action', options)).toBe(voiceAction);
        expect(getByTestId('actions.voice_message_action', options)).not.toBeVisible();
    });

    it('should show send instead of an unusable microphone when uploads are disabled', () => {
        const {getByTestId} = renderWithIntlAndTheme(
            <QuickActions
                {...baseProps}
                canUploadFiles={false}
            />,
        );

        expect(getByTestId('send')).toBeVisible();
    });

    it('should show send instead of an unusable microphone during a call', () => {
        jest.mocked(useCurrentCall).mockReturnValue({} as ReturnType<typeof useCurrentCall>);
        const {getByTestId} = renderWithIntlAndTheme(<QuickActions {...baseProps}/>);

        expect(getByTestId('send')).toBeVisible();
    });

    it('should not show a row of actions when there is nothing for it but what can be typed', () => {
        const {queryByTestId} = renderWithIntlAndTheme(
            <QuickActions
                {...baseProps}
                composer={{...composer, showExtras: true}}
            />,
        );

        expect(queryByTestId('actions.extras')).toBeNull();
        expect(queryByTestId('actions.at_input_action')).toBeNull();
    });

    it('should keep the extra actions mounted when they are hidden', () => {
        const props = {...baseProps, isAgentsEnabled: true};
        const {getByTestId, rerender} = renderWithIntlAndTheme(<QuickActions {...props}/>);
        const extras = getByTestId('actions.extras', {includeHiddenElements: true});
        expect(extras).not.toBeVisible();

        rerender(
            <QuickActions
                {...props}
                composer={{...composer, showExtras: true}}
            />,
        );

        expect(getByTestId('actions.extras')).toBe(extras);
        expect(extras).toBeVisible();
    });
});
