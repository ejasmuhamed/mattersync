// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {act, fireEvent} from '@testing-library/react-native';
import React from 'react';

import {renderWithIntlAndTheme} from '@test/intl-test-helper';

import Modifiers from './index';

import type {SearchRef} from '@components/search';
import type {SharedValue} from 'react-native-reanimated';

describe('Modifiers', () => {
    const renderComponent = () => {
        return renderWithIntlAndTheme(
            <Modifiers
                setSearchValue={jest.fn()}
                scrollEnabled={{value: true} as SharedValue<boolean>}
                searchRef={React.createRef<SearchRef>()}
            />,
        );
    };

    it('should start collapsed and open when the title is pressed', () => {
        jest.useFakeTimers();
        const {getByTestId, queryByTestId} = renderComponent();
        const toggle = getByTestId('search.modifier.toggle');
        expect(toggle.props.accessibilityState).toEqual(expect.objectContaining({expanded: false}));
        expect(queryByTestId('search.modifier.from', {includeHiddenElements: false})).toBeNull();

        act(() => {
            fireEvent.press(toggle);
            jest.advanceTimersByTime(400);
        });
        expect(getByTestId('search.modifier.toggle').props.accessibilityState).toEqual(expect.objectContaining({expanded: true}));
        for (const name of ['from', 'in', 'exclude', 'phrases']) {
            expect(queryByTestId(`search.modifier.${name}`, {includeHiddenElements: false})).toBeTruthy();
        }
        jest.useRealTimers();
    });
});
