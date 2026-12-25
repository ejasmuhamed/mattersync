// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import Svg, {Circle, ClipPath, Defs, G, Rect} from 'react-native-svg';

import {getBubbleTheme, getWallpaperColors} from '@components/post_list/post/bubble/utils';
import {changeOpacity} from '@utils/theme';

type ThemeThumbnailProps = {
    borderColor: string;
    theme: Theme;
    width: number;
}

const BASE_WIDTH = 160;
const BASE_HEIGHT = 190;
const RADIUS = 12;
const HEADER_HEIGHT = 30;
const FOOTER_HEIGHT = 26;
const LINE_HEIGHT = 5;
const CLIP_ID = 'theme_thumbnail';

type Bubble = {
    isOwn: boolean;
    lines: number[];
    y: number;
}

const BUBBLES: Bubble[] = [
    {isOwn: false, lines: [72, 48], y: 40},
    {isOwn: true, lines: [56], y: 74},
    {isOwn: false, lines: [60], y: 98},
    {isOwn: true, lines: [76, 40], y: 122},
];

/** A small drawing of a chat in the given theme. */
const ThemeThumbnail = ({borderColor, theme, width}: ThemeThumbnailProps) => {
    const height = Math.round((width * BASE_HEIGHT) / BASE_WIDTH);
    const text = changeOpacity(theme.centerChannelColor, 0.32);
    const faint = changeOpacity(theme.centerChannelColor, 0.12);
    const footerY = BASE_HEIGHT - FOOTER_HEIGHT;

    return (
        <Svg
            fill='none'
            height={height}
            viewBox={`-2 -2 ${BASE_WIDTH + 4} ${BASE_HEIGHT + 4}`}
            width={width}
        >
            <Defs>
                <ClipPath id={CLIP_ID}>
                    <Rect
                        height={BASE_HEIGHT}
                        rx={RADIUS}
                        width={BASE_WIDTH}
                    />
                </ClipPath>
            </Defs>
            <G clipPath={`url(#${CLIP_ID})`}>
                <Rect
                    fill={getWallpaperColors(theme).background}
                    height={BASE_HEIGHT}
                    width={BASE_WIDTH}
                />
                <Rect
                    fill={theme.centerChannelBg}
                    height={HEADER_HEIGHT}
                    width={BASE_WIDTH}
                />
                <Circle
                    cx={20}
                    cy={HEADER_HEIGHT / 2}
                    fill={theme.onlineIndicator}
                    r={8}
                />
                <Rect
                    fill={text}
                    height={LINE_HEIGHT}
                    rx={LINE_HEIGHT / 2}
                    width={56}
                    x={36}
                    y={(HEADER_HEIGHT - LINE_HEIGHT) / 2}
                />
                {BUBBLES.map(({isOwn, lines, y}) => {
                    const bubbleWidth = Math.max(...lines) + 16;
                    const x = isOwn ? BASE_WIDTH - bubbleWidth - 10 : 10;
                    return (
                        <G key={y}>
                            <Rect
                                fill={getBubbleTheme(theme, isOwn).centerChannelBg}
                                height={(lines.length * 10) + 8}
                                rx={8}
                                width={bubbleWidth}
                                x={x}
                                y={y}
                            />
                            {lines.map((lineWidth, index) => (
                                <Rect
                                    key={lineWidth}
                                    fill={text}
                                    height={LINE_HEIGHT}
                                    rx={LINE_HEIGHT / 2}
                                    width={lineWidth}
                                    x={x + 8}
                                    y={y + 7 + (index * 10)}
                                />
                            ))}
                        </G>
                    );
                })}
                <Rect
                    fill={theme.centerChannelBg}
                    height={FOOTER_HEIGHT}
                    width={BASE_WIDTH}
                    y={footerY}
                />
                <Rect
                    fill={faint}
                    height={14}
                    rx={7}
                    width={BASE_WIDTH - 44}
                    x={10}
                    y={footerY + 6}
                />
                <Circle
                    cx={BASE_WIDTH - 18}
                    cy={footerY + 13}
                    fill={theme.buttonBg}
                    r={8}
                />
            </G>
            <Rect
                height={BASE_HEIGHT + 2}
                rx={RADIUS + 1}
                stroke={borderColor}
                strokeWidth={2}
                width={BASE_WIDTH + 2}
                x={-1}
                y={-1}
            />
        </Svg>
    );
};

export default ThemeThumbnail;
