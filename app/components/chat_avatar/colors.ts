// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import tinyColor from 'tinycolor2';

import {blendColors} from '@utils/theme';

type AvatarColors = {
    background: string;
    icon: string;
};

// No blue here: it is the color of links, unread badges and buttons.
const HUES = ['#0f857a', '#bf5316', '#7a4fc4', '#bd3673', '#38823b', '#97690a', '#c0433a', '#6b7a12'];

const palettes = new WeakMap<Theme, AvatarColors[]>();

const getPalette = (theme: Theme) => {
    let palette = palettes.get(theme);
    if (!palette) {
        const isDark = tinyColor(theme.centerChannelBg).isDark();
        palette = HUES.map((hue) => ({
            background: blendColors(theme.centerChannelBg, hue, isDark ? 0.36 : 0.16, true),
            icon: isDark ? blendColors(hue, '#ffffff', 0.5, true) : hue,
        }));
        palettes.set(theme, palette);
    }
    return palette;
};

/** A soft color for the round picture of a channel or group, always the same for the same chat. */
export const getChatAvatarColors = (channelId: string, theme: Theme): AvatarColors => {
    let hash = 0;
    for (let i = 0; i < channelId.length; i++) {
        hash = ((hash * 31) + channelId.charCodeAt(i)) % 1000003;
    }
    const palette = getPalette(theme);
    return palette[hash % palette.length];
};
