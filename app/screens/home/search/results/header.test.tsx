// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';

import {renderWithIntlAndTheme} from '@test/intl-test-helper';
import {FileFilters} from '@utils/file';
import {TabTypes} from '@utils/search';

import Header from './header';

// Some subcomponents require react-native-camera-roll, which is not available in the test environment
jest.mock('@react-native-camera-roll/camera-roll', () => ({}));

describe('Header', () => {
    const onFilterChanged = jest.fn();

    const baseTabsProps = {
        tabs: [{
            id: 'tab1',
            name: {id: 'tab1.name', defaultMessage: 'Tab 1'},
            hasDot: true,
        }],
        selectedTab: 'tab1',
        onTabChange: jest.fn(),
        testID: 'testID',
    };

    it.each([
        {selectedTab: TabTypes.FILES, shouldShowIcon: true, label: 'should render the file type filter when the Files tab is selected'},
        {selectedTab: TabTypes.MESSAGES, shouldShowIcon: false, label: 'should not render the file type filter when the Messages tab is selected'},
    ])('$label', ({selectedTab, shouldShowIcon}) => {
        const {queryByTestId} = renderWithIntlAndTheme(
            <Header
                onFilterChanged={onFilterChanged}
                selectedTab={selectedTab}
                selectedFilter={FileFilters.ALL}
                tabsProps={baseTabsProps}
            />,
        );

        if (shouldShowIcon) {
            expect(queryByTestId('search.filters.file_type_icon')).toBeTruthy();
        } else {
            expect(queryByTestId('search.filters.file_type_icon')).toBeFalsy();
        }
    });

    it('should render the provided tabsComponent', () => {
        const {getByTestId} = renderWithIntlAndTheme(
            <Header
                onFilterChanged={onFilterChanged}
                selectedTab={TabTypes.MESSAGES}
                selectedFilter={FileFilters.ALL}
                tabsProps={baseTabsProps}
            />,
        );

        expect(getByTestId('testID.tab1.button')).toBeTruthy();
    });
});
