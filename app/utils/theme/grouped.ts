// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import tinyColor from 'tinycolor2';

import {blendColors} from '@utils/theme';

type GroupedColors = {
    background: string;
    card: string;
};

const groupedColors = new WeakMap<Theme, GroupedColors>();

/**
 * Colors for pages made of rounded cards. On light themes the page is tinted and the cards are
 * plain; on dark themes the page is plain and the cards are raised.
 */
export const getGroupedColors = (theme: Theme): GroupedColors => {
    let colors = groupedColors.get(theme);
    if (!colors) {
        const tint = (opacity: number) => blendColors(theme.centerChannelBg, theme.centerChannelColor, opacity, true);
        colors = tinyColor(theme.centerChannelBg).isLight() ? {
            background: tint(0.06),
            card: theme.centerChannelBg,
        } : {
            background: theme.centerChannelBg,
            card: tint(0.08),
        };
        groupedColors.set(theme, colors);
    }

    return colors;
};
