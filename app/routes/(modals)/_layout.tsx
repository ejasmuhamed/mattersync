// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {Stack} from 'expo-router';
import {useMemo} from 'react';
import {Platform} from 'react-native';
import tinyColor from 'tinycolor2';

import {CustomThemeProvider, useTheme} from '@context/theme';
import {withServerDatabase} from '@database/components';
import {getHomeTheme} from '@utils/theme/home';

import type {NativeStackNavigationOptions} from '@react-navigation/native-stack';

function ModalsLayout() {
    const theme = getHomeTheme(useTheme());

    const screenOptions = useMemo<NativeStackNavigationOptions>(() => ({
        headerShown: true,
        headerBackButtonMenuEnabled: false,
        ...Platform.select({android: {
            statusBarBackgroundColor: theme.sidebarBg,
            statusBarStyle: tinyColor(theme.sidebarBg).isLight() ? 'dark' : 'light',
        }}),
    }), [theme.sidebarBg]);

    return (
        <CustomThemeProvider theme={theme}>
            <Stack screenOptions={screenOptions}/>
        </CustomThemeProvider>
    );
}

export default withServerDatabase(ModalsLayout);
