// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useEffect, useMemo, useState} from 'react';
import {defineMessages, useIntl} from 'react-intl';
import {DeviceEventEmitter, Pressable, Text, View} from 'react-native';
import Animated, {useAnimatedStyle, withTiming} from 'react-native-reanimated';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';

import {Events, Navigation as NavigationConstants, Screens, View as ViewConstants} from '@constants';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import Account from './account';
import Activity from './activity';
import Home from './home';
import Search from './search';

import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    container: {
        backgroundColor: theme.centerChannelBg,
        alignContent: 'center',
        flexDirection: 'row',
        height: ViewConstants.BOTTOM_TAB_HEIGHT,
        justifyContent: 'center',
    },
    outerContainer: {
        backgroundColor: theme.centerChannelBg,
    },
    item: {
        alignItems: 'center',
        flex: 1,
        gap: 2,
    },
    pressed: {
        opacity: 0.72,
    },
    pill: {
        alignItems: 'center',
        borderRadius: 15,
        height: 30,
        justifyContent: 'center',
        width: 56,
    },
    pillFocused: {
        backgroundColor: changeOpacity(theme.centerChannelColor, 0.1),
    },
    label: {
        color: changeOpacity(theme.centerChannelColor, 0.64),
        ...typography('Body', 25, 'SemiBold'),
    },
    labelFocused: {
        color: theme.centerChannelColor,
    },
    separator: {
        borderTopColor: changeOpacity(theme.centerChannelColor, 0.08),
        borderTopWidth: 0.5,
    },
}));

const labels = defineMessages({
    [Screens.ACCOUNT]: {id: 'tab_bar.account', defaultMessage: 'You'},
    [Screens.CHANNEL_LIST]: {id: 'tab_bar.chats', defaultMessage: 'Chats'},
    [Screens.MENTIONS]: {id: 'activity.title', defaultMessage: 'Activity'},
    [Screens.SEARCH]: {id: 'tab_bar.search', defaultMessage: 'Search'},
});

const TabComponents: Record<string, any> = {
    [Screens.ACCOUNT]: Account,
    [Screens.CHANNEL_LIST]: Home,
    [Screens.MENTIONS]: Activity,
    [Screens.SEARCH]: Search,
};

// Saved is opened from the home header, so it has a route but no tab.
const HIDDEN_ROUTES = new Set<string>(['index', Screens.SAVED_MESSAGES]);

function TabBar({state, descriptors, navigation, theme}: BottomTabBarProps & {theme: Theme}) {
    const [visible, setVisible] = useState<boolean|undefined>();
    const {formatMessage} = useIntl();
    const tabs = useMemo(() => state.routes.filter((route) => !HIDDEN_ROUTES.has(route.name)), [state.routes]);
    const currentRouteName = state.routes[state.index]?.name;
    const highlightedRouteName = currentRouteName === Screens.SAVED_MESSAGES ? Screens.CHANNEL_LIST : currentRouteName;
    const style = getStyleSheet(theme);
    const safeareaInsets = useSafeAreaInsets();

    // Where the screen has a home indicator the tabs can sit lower, reaching into the space kept free for it.
    const itemSpacing = {paddingTop: safeareaInsets.bottom ? 12 : 4};

    useEffect(() => {
        const event = DeviceEventEmitter.addListener(Events.TAB_BAR_VISIBLE, (show) => {
            setVisible(show);
        });

        return () => event.remove();
    }, []);

    useEffect(() => {
        const listner = DeviceEventEmitter.addListener(NavigationConstants.NAVIGATION_HOME, () => {
            navigation.navigate(Screens.HOME);
        });

        return () => listner.remove();
    });

    useEffect(() => {
        const listner = DeviceEventEmitter.addListener(NavigationConstants.NAVIGATE_TO_TAB, ({screen, params = {}}: {screen: string; params: any}) => {
            const lastTab = state.history[state.history.length - 1];
            // eslint-disable-next-line max-nested-callbacks
            const routeIndex = state.routes.findIndex((r) => r.name === screen);
            const route = state.routes[routeIndex];
            // eslint-disable-next-line max-nested-callbacks
            const lastIndex = state.routes.findIndex((r) => r.key === lastTab.key);
            const direction = lastIndex < routeIndex ? 'right' : 'left';
            const event = navigation.emit({
                type: 'tabPress',
                target: screen,
                canPreventDefault: true,
            });

            if (!event.defaultPrevented) {
                // The `merge: true` option makes sure that the params inside the tab screen are preserved
                navigation.navigate({params: {direction, ...params}, name: route.name, merge: false});
            }
        });

        return () => listner.remove();
    }, [navigation, state]);

    const animatedStyle = useAnimatedStyle(() => {
        if (visible === undefined) {
            return {transform: [{translateY: 0}]};
        }

        const height = visible ? withTiming(0, {duration: 200}) : withTiming(ViewConstants.BOTTOM_TAB_HEIGHT + safeareaInsets.bottom, {duration: 150});
        return {
            transform: [{translateY: height}],
        };
    }, [visible, safeareaInsets.bottom]);

    return (
        <SafeAreaView edges={['bottom']}>
            <Animated.View style={style.outerContainer}>
                <Animated.View style={[style.container, style.separator, animatedStyle]}>
                    {tabs.map((route, index) => {
                        const {options} = descriptors[route.key];

                        const isFocused = route.name === highlightedRouteName;
                        const message = labels[route.name as keyof typeof labels];
                        const label = message ? formatMessage(message) : options.title;

                        const onPress = () => {
                            const lastTab = state.history[state.history.length - 1];
                            const lastIndex = tabs.findIndex((r) => r.key === lastTab.key);
                            const direction = lastIndex < index ? 'right' : 'left';
                            const event = navigation.emit({
                                type: 'tabPress',
                                target: route.key,
                                canPreventDefault: true,
                            });
                            DeviceEventEmitter.emit(NavigationConstants.TAB_PRESSED);
                            if (route.name !== currentRouteName && !event.defaultPrevented) {
                            // The `merge: true` option makes sure that the params inside the tab screen are preserved
                                navigation.navigate({params: {direction}, name: route.name, merge: false});
                            }
                        };

                        const onLongPress = () => {
                            navigation.emit({
                                type: 'tabLongPress',
                                target: route.key,
                            });
                        };

                        const renderOption = () => {
                        // Route names now match screen constants directly
                            const Component = TabComponents[route.name];
                            const props = {isFocused, theme};
                            if (Component) {
                                return <Component {...props}/>;
                            }

                            return null;
                        };

                        return (
                            <Pressable
                                key={route.name}
                                accessibilityRole='button'
                                accessibilityState={isFocused ? {selected: true} : {}}
                                accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
                                testID={options.tabBarButtonTestID}
                                onPress={onPress}
                                onLongPress={onLongPress}
                                style={({pressed}) => [style.item, itemSpacing, pressed && style.pressed]}
                            >
                                <View style={[style.pill, isFocused && style.pillFocused]}>
                                    {renderOption()}
                                </View>
                                <Text
                                    numberOfLines={1}
                                    style={[style.label, isFocused && style.labelFocused]}
                                >
                                    {label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </Animated.View>
            </Animated.View>
        </SafeAreaView>

    );
}

export default TabBar;
