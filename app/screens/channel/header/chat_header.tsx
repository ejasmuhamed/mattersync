// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {type ReactElement, useMemo} from 'react';
import {useIntl} from 'react-intl';
import {Platform, Pressable, StatusBar, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import tinyColor from 'tinycolor2';

import ChatAvatar from '@components/chat_avatar';
import CompassIcon from '@components/compass_icon';
import NavigationButton, {type NavigationButtonProps} from '@components/navigation_button';
import {Screens} from '@constants';
import {useTheme} from '@context/theme';
import {useIsTablet} from '@hooks/device';
import {useDefaultHeaderHeight} from '@hooks/header';
import {useCurrentScreen} from '@store/navigation_store';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import type ChannelModel from '@typings/database/models/servers/channel';

const AVATAR_SIZE = 36;
const BACK_HIT_SLOP = {top: 12, bottom: 12, left: 12, right: 4};

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    container: {
        alignItems: 'center',
        backgroundColor: theme.centerChannelBg,
        borderBottomColor: changeOpacity(theme.centerChannelColor, 0.12),
        borderBottomWidth: StyleSheet.hairlineWidth,
        flexDirection: 'row',
        paddingLeft: 8,
        paddingRight: 8,
        position: 'absolute',
        width: '100%',
        zIndex: 10,
    },
    back: {
        alignItems: 'center',
        flexDirection: 'row',
        height: 44,
        paddingRight: 6,
    },
    info: {
        alignItems: 'center',
        flex: 1,
        flexDirection: 'row',
        gap: 10,
    },
    text: {
        flex: 1,
    },
    titleRow: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 4,
    },
    title: {
        color: theme.centerChannelColor,
        flexShrink: 1,
        ...typography('Body', 200, 'SemiBold'),
        lineHeight: 21,
    },
    subtitleRow: {
        alignItems: 'center',
        flexDirection: 'row',
    },
    subtitle: {
        color: changeOpacity(theme.centerChannelColor, 0.64),
        ...typography('Body', 75),
        lineHeight: 16,
    },
    buttons: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 8,
        paddingLeft: 8,
    },
    pressed: {
        opacity: 0.6,
    },
}));

type Props = {
    channel?: ChannelModel;
    leftComponent?: ReactElement;
    onBackPress: () => void;
    onTitlePress: () => void;
    rightButtons: NavigationButtonProps[];
    showBackButton: boolean;
    subtitle?: string;
    subtitleCompanion?: ReactElement;

    /** Takes the subtitle's line when provided. */
    subtitleComponent?: ReactElement;
    title: string;
    titleCompanion?: ReactElement;
};

/** The bar above a chat: back, picture, and name beside each other, with the actions on the right. */
const ChatHeader = ({
    channel,
    leftComponent,
    onBackPress,
    onTitlePress,
    rightButtons,
    showBackButton,
    subtitle,
    subtitleCompanion,
    subtitleComponent,
    title,
    titleCompanion,
}: Props) => {
    const {formatMessage} = useIntl();
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const insets = useSafeAreaInsets();
    const isTablet = useIsTablet();
    const height = useDefaultHeaderHeight();
    const currentScreen = useCurrentScreen();

    const containerStyle = useMemo(
        () => [styles.container, {height, paddingTop: isTablet ? 0 : insets.top}],
        [height, insets.top, isTablet, styles.container],
    );

    // Screens opened over the chat with a colored header manage the status bar themselves.
    const ownsStatusBar = !isTablet && (currentScreen === Screens.CHANNEL || currentScreen === Screens.THREAD);

    return (
        <View style={containerStyle}>
            {ownsStatusBar && <StatusBar barStyle={tinyColor(theme.centerChannelBg).isLight() ? 'dark-content' : 'light-content'}/>}
            {showBackButton &&
            <Pressable
                accessibilityLabel={formatMessage({id: 'generic.back', defaultMessage: 'Back'})}
                accessibilityRole='button'
                hitSlop={BACK_HIT_SLOP}
                onPress={onBackPress}
                style={({pressed}) => [styles.back, pressed && styles.pressed]}
                testID='navigation.header.back'
            >
                <CompassIcon
                    color={theme.centerChannelColor}
                    name={Platform.select({android: 'arrow-left', default: 'arrow-back-ios'})}
                    size={24}
                />
                {leftComponent}
            </Pressable>
            }
            <Pressable
                onPress={onTitlePress}
                style={({pressed}) => [styles.info, pressed && styles.pressed]}

                // Buttons inside the subtitle would be out of reach for screen readers if this were one element.
                accessible={!subtitleComponent}
                accessibilityRole='button'
                testID='channel_header.info.button'
            >
                {channel &&
                <ChatAvatar
                    channel={channel}
                    showStatus={false}
                    size={AVATAR_SIZE}
                />
                }
                <View style={styles.text}>
                    <View style={styles.titleRow}>
                        <Text
                            numberOfLines={1}
                            style={styles.title}
                            testID='navigation.header.title'
                        >
                            {title}
                        </Text>
                        {titleCompanion}
                    </View>
                    {subtitleComponent}
                    {!subtitleComponent && Boolean(subtitle || subtitleCompanion) &&
                    <View style={styles.subtitleRow}>
                        {Boolean(subtitle) &&
                        <Text
                            numberOfLines={1}
                            style={styles.subtitle}
                            testID='navigation.header.subtitle'
                        >
                            {subtitle}
                        </Text>
                        }
                        {subtitleCompanion}
                    </View>
                    }
                </View>
            </Pressable>
            <View style={styles.buttons}>
                {rightButtons.map((button) => (
                    <NavigationButton
                        {...button}
                        key={button.id}
                        color={theme.centerChannelColor}
                        iconSize={24}
                    />
                ))}
            </View>
        </View>
    );
};

export default ChatHeader;
