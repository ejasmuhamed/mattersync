// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

export const AVATAR_SIZE = 52;

export const getChatRowStyle = makeStyleSheetFromTheme((theme: Theme) => ({
    container: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    pressed: {
        backgroundColor: changeOpacity(theme.centerChannelColor, 0.08),
    },
    content: {
        flex: 1,
        gap: 2,
    },
    name: {
        color: theme.centerChannelColor,
        flexShrink: 1,
        ...typography('Body', 200, 'SemiBold'),
    },
    hint: {
        color: changeOpacity(theme.centerChannelColor, 0.64),
        ...typography('Body', 100),
    },
}));
