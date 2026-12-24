// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {type Dispatch, type RefObject, type SetStateAction, useCallback, useMemo, useRef, useState} from 'react';
import {type IntlShape, useIntl} from 'react-intl';
import {Pressable, type PressableStateCallbackType} from 'react-native';
import Animated, {type SharedValue, useSharedValue, useAnimatedStyle, withTiming} from 'react-native-reanimated';

import CompassIcon from '@components/compass_icon';
import FormattedText from '@components/formatted_text';
import {useTheme} from '@context/theme';
import useDidMount from '@hooks/did_mount';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import Modifier, {type ModifierItem} from './modifier';

import type {SearchRef} from '@components/search';

const MODIFIER_LABEL_HEIGHT = 48;

const getStyleFromTheme = makeStyleSheetFromTheme((theme) => {
    return {
        header: {
            alignItems: 'center',
            flexDirection: 'row',
            paddingVertical: 16,
        },
        pressed: {
            opacity: 0.72,
        },
        title: {
            color: theme.centerChannelColor,
            flex: 1,
            ...typography('Heading', 300, 'SemiBold'),
        },
    };
});

const getModifiersSectionsData = (intl: IntlShape): ModifierItem[] => {
    const formatMessage = intl.formatMessage;

    return [{
        term: 'From:',
        testID: 'search.modifier.from',
        description: formatMessage({id: 'mobile.search.modifier.from', defaultMessage: 'a specific user'}),
    }, {
        term: 'In:',
        testID: 'search.modifier.in',
        description: formatMessage({id: 'mobile.search.modifier.in', defaultMessage: 'a specific channel'}),
    }, {
        term: '-',
        testID: 'search.modifier.exclude',
        description: formatMessage({id: 'mobile.search.modifier.exclude', defaultMessage: 'exclude search terms'}),
    }, {
        term: '""',
        testID: 'search.modifier.phrases',
        description: formatMessage({id: 'mobile.search.modifier.phrases', defaultMessage: 'messages with phrases'}),
        cursorPosition: -1,
    }];
};

type Props = {
    scrollEnabled: SharedValue<boolean>;
    searchRef: RefObject<SearchRef | null>;
    setSearchValue: Dispatch<SetStateAction<string>>;
    searchValue?: string;
}
const Modifiers = ({scrollEnabled, searchValue, setSearchValue, searchRef}: Props) => {
    const theme = useTheme();
    const intl = useIntl();

    const [expanded, setExpanded] = useState(false);
    const height = useSharedValue(0);
    const data = useMemo(() => getModifiersSectionsData(intl), [intl]);
    const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

    const styles = getStyleFromTheme(theme);
    const animatedStyle = useAnimatedStyle(() => ({
        width: '100%',
        height: withTiming(height.value, {duration: 300}),
        overflow: 'hidden',
    }), []);

    const toggleExpanded = useCallback(() => {
        const nextExpanded = !expanded;
        setExpanded(nextExpanded);
        scrollEnabled.value = false;
        height.value = nextExpanded ? data.length * MODIFIER_LABEL_HEIGHT : 0;

        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
            scrollEnabled.value = true;
        }, 350);
    }, [data.length, expanded, height, scrollEnabled]);

    useDidMount(() => {
        return () => {
            if (timeoutRef.current) {
                scrollEnabled.value = true;
                clearTimeout(timeoutRef.current);
            }
        };
    });

    const headerStyle = useCallback(({pressed}: PressableStateCallbackType) => [styles.header, pressed && styles.pressed], [styles]);

    const renderModifier = (item: ModifierItem) => {
        return (
            <Modifier
                key={item.term}
                item={item}
                searchRef={searchRef}
                searchValue={searchValue}
                setSearchValue={setSearchValue}
            />
        );
    };

    return (
        <>
            <Pressable
                accessibilityRole='button'
                accessibilityState={{expanded}}
                onPress={toggleExpanded}
                style={headerStyle}
                testID='search.modifier.toggle'
            >
                <FormattedText
                    style={styles.title}
                    id={'screen.search.modifier.header'}
                    defaultMessage='Search options'
                    testID='search.modifier.header'
                />
                <CompassIcon
                    color={changeOpacity(theme.centerChannelColor, 0.56)}
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={24}
                />
            </Pressable>
            <Animated.View
                accessibilityElementsHidden={!expanded}
                importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}
                style={animatedStyle}
            >
                {data.map((item) => renderModifier(item))}
            </Animated.View>
        </>
    );
};

export default Modifiers;

