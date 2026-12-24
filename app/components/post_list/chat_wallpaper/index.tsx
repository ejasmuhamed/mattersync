// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {StyleSheet, View} from 'react-native';
import Svg, {Defs, G, Path, Pattern, Rect} from 'react-native-svg';

import {getWallpaperColors} from '@components/post_list/post/bubble/utils';

import {placements, TILE_HEIGHT, TILE_WIDTH} from './doodles';

type Props = {

    /** Follows the rounded sheet the messages sit on, on screens with a colored header. */
    isRounded: boolean;
    theme: Theme;
};

const PATTERN_ID = 'chat_wallpaper';

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFill,
        overflow: 'hidden',
    },
    rounded: {
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
    },
});

/** The patterned backdrop behind chat bubbles. */
const ChatWallpaper = ({isRounded, theme}: Props) => {
    const {background, doodle} = getWallpaperColors(theme);

    return (
        <View
            accessibilityElementsHidden={true}
            importantForAccessibility='no-hide-descendants'
            pointerEvents='none'
            style={[styles.container, isRounded && styles.rounded, {backgroundColor: background}]}
            testID='chat_wallpaper'
        >
            <Svg
                height='100%'
                width='100%'
            >
                <Defs>
                    <Pattern
                        id={PATTERN_ID}
                        height={TILE_HEIGHT}
                        patternUnits='userSpaceOnUse'
                        width={TILE_WIDTH}
                    >
                        <G
                            fill='none'
                            stroke={doodle}
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth={1.2}
                        >
                            {placements.map(({key, path, transform}) => (
                                <Path
                                    key={key}
                                    d={path}
                                    transform={transform}
                                />
                            ))}
                        </G>
                    </Pattern>
                </Defs>
                <Rect
                    fill={`url(#${PATTERN_ID})`}
                    height='100%'
                    width='100%'
                />
            </Svg>
        </View>
    );
};

export default React.memo(ChatWallpaper);
