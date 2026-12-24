// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback, useMemo} from 'react';
import {Text, Pressable, View} from 'react-native';

import {switchToGlobalDrafts} from '@actions/local/draft';
import {
    getStyleSheet as getChannelItemStyleSheet,
    ROW_HEIGHT,
} from '@components/channel_item/channel_item';
import CompassIcon from '@components/compass_icon';
import FormattedText from '@components/formatted_text';
import {useServerUrl} from '@context/server';
import {useTheme} from '@context/theme';
import {useIsTablet} from '@hooks/device';
import {usePreventDoubleTap} from '@hooks/utils';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

type DraftListProps = {
    isActiveTab: boolean;
    draftsCount: number;
    scheduledPostCount: number;
    scheduledPostHasError: boolean;
};

// Lines the row up with the pictures and names of the chats below it.
const ICON_WIDTH = 52;
const ROW_PADDING = 16;

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    container: {
        gap: 12,
        paddingHorizontal: ROW_PADDING,
    },
    icon: {
        color: changeOpacity(theme.sidebarText, 0.5),
        fontSize: 24,
        textAlign: 'center',
        width: ICON_WIDTH,
    },
    iconActive: {
        color: theme.sidebarText,
    },
    iconInfo: {
        color: changeOpacity(theme.centerChannelColor, 0.72),
    },
    text: {
        flex: 1,
    },
    name: {
        color: theme.sidebarText,
        ...typography('Body', 200, 'SemiBold'),
    },
    countContainer: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    errorCountContainer: {
        backgroundColor: theme.dndIndicator,
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    count: {
        color: theme.sidebarText,
        ...typography('Body', 75, 'SemiBold'),
        opacity: 0.64,
    },
    badgeOpacityWithError: {
        opacity: 1,
    },
    opacity: {
        opacity: 0.56,
    },
    countBadgeContainer: {
        display: 'flex',
        flexDirection: 'row',
        gap: 8,
    },
}));

const DraftsButton: React.FC<DraftListProps> = ({
    isActiveTab,
    draftsCount,
    scheduledPostCount,
    scheduledPostHasError,
}) => {
    const serverUrl = useServerUrl();
    const theme = useTheme();
    const styles = getChannelItemStyleSheet(theme);
    const customStyles = getStyleSheet(theme);
    const isTablet = useIsTablet();

    const handlePress = usePreventDoubleTap(useCallback(() => {
        switchToGlobalDrafts(serverUrl);
    }, [serverUrl]));

    const isActive = isTablet && isActiveTab;

    const [containerStyle, iconStyle, textStyle] = useMemo(() => {
        const container = [
            styles.container,
            customStyles.container,
            isActive && styles.activeItem,
            isActive && {
                paddingLeft: ROW_PADDING - styles.activeItem.borderLeftWidth,
            },
            {minHeight: ROW_HEIGHT},
        ];

        const icon = [
            customStyles.icon,
            isActive && customStyles.iconActive,
        ];

        const text = [
            customStyles.text,
            styles.text,
            customStyles.name,
            isActive && styles.textActive,
        ];

        return [container, icon, text];
    }, [customStyles, isActive, styles]);

    return (
        <Pressable
            style={({pressed}) => [pressed && {opacity: 0.72}]}
            onPress={handlePress}
            testID='channel_list.drafts.button'
        >
            <View style={containerStyle}>
                <CompassIcon
                    name='send-outline'
                    style={iconStyle}
                />
                <FormattedText
                    id='drafts'
                    defaultMessage='Drafts'
                    style={textStyle}
                />
                <View style={customStyles.countBadgeContainer}>
                    {
                        draftsCount > 0 &&
                        <View
                            testID='channel_list.drafts.count.container'
                            style={customStyles.countContainer}
                        >
                            <CompassIcon
                                name='pencil-outline'
                                size={14}
                                color={theme.sidebarText}
                                style={customStyles.opacity}
                            />
                            <Text
                                testID='channel_list.drafts.count'
                                style={customStyles.count}
                            >
                                {draftsCount}
                            </Text>
                        </View>
                    }
                    {
                        scheduledPostCount > 0 &&
                        <View
                            testID='channel_list.scheduled_post.count.container'
                            style={[customStyles.countContainer, scheduledPostHasError && customStyles.errorCountContainer]}
                        >
                            <CompassIcon
                                name='clock-send-outline'
                                size={14}
                                color={theme.sidebarText}
                                style={scheduledPostHasError ? customStyles.badgeOpacityWithError : customStyles.opacity}
                            />
                            <Text
                                testID='channel_list.scheduled_post.count'
                                style={[customStyles.count, scheduledPostHasError && customStyles.badgeOpacityWithError]}
                            >
                                {scheduledPostCount}
                            </Text>
                        </View>
                    }
                </View>
            </View>
        </Pressable>
    );
};

export default DraftsButton;
