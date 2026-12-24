// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useRoute} from '@react-navigation/native';
import React, {useCallback, useState} from 'react';
import {ScrollView, View} from 'react-native';
import Animated, {useAnimatedStyle, withTiming} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {View as ViewConstants, Screens} from '@constants';
import {useTheme} from '@context/theme';
import useAndroidHomeTabBackHandler from '@hooks/android_home_tab_back_handler';
import {useIsTablet} from '@hooks/device';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {getGroupedColors} from '@utils/theme/grouped';

import AccountOptions from './components/options';
import AccountTabletView from './components/tablet_view';
import AccountUserInfo from './components/user_info';

import type UserModel from '@typings/database/models/servers/user';

type AccountScreenProps = {
    currentUser?: UserModel;
    enableCustomUserStatuses: boolean;
    showFullName: boolean;
};

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => {
    return {
        container: {
            flex: 1,
            backgroundColor: getGroupedColors(theme).background,
        },
        flexRow: {
            flex: 1,
            flexDirection: 'row',
        },
        tabletContainer: {
            backgroundColor: theme.centerChannelBg,
            flex: 1,
        },
        tabletDivider: {
            borderLeftWidth: 1,
            borderLeftColor: changeOpacity(theme.centerChannelColor, 0.16),
        },
        content: {
            paddingHorizontal: 16,
            paddingBottom: 24,
        },
    };
});

const AccountScreen = ({currentUser, enableCustomUserStatuses, showFullName}: AccountScreenProps) => {
    const theme = useTheme();
    const [start, setStart] = useState(false);
    const route = useRoute();
    const insets = useSafeAreaInsets();
    const isTablet = useIsTablet();

    useAndroidHomeTabBackHandler(Screens.ACCOUNT);

    let tabletSidebarStyle;
    if (isTablet) {
        const {TABLET_SIDEBAR_WIDTH} = ViewConstants;
        tabletSidebarStyle = {maxWidth: TABLET_SIDEBAR_WIDTH};
    }

    const params = route.params! as {direction: string};
    const toLeft = params.direction === 'left';

    const onLayout = useCallback(() => {
        setStart(true);
    }, []);

    const animated = useAnimatedStyle(() => {
        if (start) {
            return {
                opacity: withTiming(1, {duration: 150}),
                transform: [{translateX: withTiming(0, {duration: 150})}],
            };
        }

        return {
            opacity: withTiming(0, {duration: 150}),
            transform: [{translateX: withTiming(toLeft ? -25 : 25, {duration: 150})}],
        };
    }, [start]);

    const styles = getStyleSheet(theme);

    const content = currentUser ? (
        <ScrollView
            alwaysBounceVertical={false}
            style={tabletSidebarStyle}
            contentContainerStyle={[styles.content, {paddingTop: insets.top + 16}]}
            testID='account.scroll_view'
        >
            <AccountUserInfo
                isTablet={isTablet}
                user={currentUser}
                showFullName={showFullName}
                theme={theme}
            />
            <AccountOptions
                enableCustomUserStatuses={enableCustomUserStatuses}
                isTablet={isTablet}
                user={currentUser}
            />
        </ScrollView>
    ) : null;

    return (
        <View
            style={styles.container}
            testID='account.screen'
        >
            <Animated.View
                onLayout={onLayout}
                style={[styles.flexRow, animated]}
            >
                {content}
                {isTablet &&
                    <View style={[styles.tabletContainer, styles.tabletDivider, {paddingTop: insets.top}]}>
                        <AccountTabletView/>
                    </View>
                }
            </Animated.View>
        </View>
    );
};

export default AccountScreen;
