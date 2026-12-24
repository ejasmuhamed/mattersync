// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {type ReactNode} from 'react';
import {View} from 'react-native';

import {useTheme} from '@context/theme';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import {getBubbleTheme} from './utils';

type Props = {
    children: ReactNode;
};

export const getSystemNoticeTextStyle = makeStyleSheetFromTheme((theme: Theme) => ({
    text: {
        color: changeOpacity(theme.centerChannelColor, 0.72),
        textAlign: 'center',
        ...typography('Body', 75),
    },
    link: {
        color: theme.linkColor,
        ...typography('Body', 75),
    },
}));

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    container: {
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 4,
    },
    pill: {
        alignItems: 'center',
        backgroundColor: getBubbleTheme(theme, false).centerChannelBg,
        borderRadius: 12,
        maxWidth: '100%',
        paddingHorizontal: 12,
        paddingVertical: 4,
    },
}));

const SystemNotice = ({children}: Props) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);

    return (
        <View style={styles.container}>
            <View style={styles.pill}>
                {children}
            </View>
        </View>
    );
};

export default SystemNotice;
