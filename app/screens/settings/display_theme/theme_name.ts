// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {defineMessages, type IntlShape} from 'react-intl';

const messages = defineMessages({
    denim: {
        id: 'settings_display.theme.light',
        defaultMessage: 'Light',
    },
    onyx: {
        id: 'settings_display.theme.dark',
        defaultMessage: 'Dark',
    },
    custom: {
        id: 'settings_display.custom_theme',
        defaultMessage: 'Custom Theme',
    },
});

/** What a theme is called in the app. It is saved as Denim or Onyx, the names other Mattermost apps know. */
export const getThemeName = (intl: IntlShape, themeType = '') => {
    const message = messages[themeType.toLowerCase() as ThemeKey];
    return message ? intl.formatMessage(message) : themeType;
};
