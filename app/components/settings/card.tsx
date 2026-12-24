// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {type StyleProp, View, type ViewStyle} from 'react-native';

import {useTheme} from '@context/theme';
import {makeStyleSheetFromTheme} from '@utils/theme';
import {getGroupedColors} from '@utils/theme/grouped';

type Props = {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    testID?: string;
};

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    card: {
        backgroundColor: getGroupedColors(theme).card,
        borderRadius: 12,
        overflow: 'hidden',
        paddingHorizontal: 16,
    },

    // Rows end with a divider; the last one falls outside of the card and gets clipped.
    content: {
        marginBottom: -1,
    },
}));

const SettingCard = ({children, style, testID}: Props) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);

    return (
        <View
            style={[styles.card, style]}
            testID={testID}
        >
            <View style={styles.content}>
                {children}
            </View>
        </View>
    );
};

export default SettingCard;
