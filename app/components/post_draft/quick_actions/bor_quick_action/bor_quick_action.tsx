// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {StyleSheet} from 'react-native';

import CompassIcon from '@components/compass_icon';
import PressableOpacity from '@components/pressable_opacity';
import {ICON_SIZE} from '@constants/post_draft';
import {useTheme} from '@context/theme';
import {changeOpacity} from '@utils/theme';

const style = StyleSheet.create({
    icon: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10,
    },
});

type Props = {
    testId?: string;
    postBoRConfig?: PostBoRConfig;
    updatePostBoRStatus: (config: PostBoRConfig) => void;
    defaultBorConfig: PostBoRConfig;
}

export default function BoRQuickAction({testId, defaultBorConfig, postBoRConfig, updatePostBoRStatus}: Props) {
    const theme = useTheme();
    const iconColor = changeOpacity(theme.centerChannelColor, 0.64);

    const toggleEnabled = useCallback(() => {
        const config = {...(postBoRConfig || defaultBorConfig)};
        config.enabled = !config.enabled;
        updatePostBoRStatus(config);
    }, [defaultBorConfig, postBoRConfig, updatePostBoRStatus]);

    return (
        <PressableOpacity
            style={style.icon}
            onPress={toggleEnabled}
        >
            <CompassIcon
                testID={testId}
                name={'fire'}
                size={ICON_SIZE}
                color={iconColor}
            />
        </PressableOpacity>
    );
}
