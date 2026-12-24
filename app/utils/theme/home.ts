// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

const homeThemes = new WeakMap<Theme, Theme>();
const originalThemes = new WeakMap<Theme, Theme>();

/**
 * The chat list sits on the same light (or dark) surface as the conversations instead of the
 * colored sidebar. Remapping the sidebar colors lets every shared sidebar component follow along.
 */
export const getHomeTheme = (theme: Theme): Theme => {
    if (originalThemes.has(theme)) {
        return theme;
    }

    let homeTheme = homeThemes.get(theme);
    if (!homeTheme) {
        homeTheme = {
            ...theme,
            sidebarBg: theme.centerChannelBg,
            sidebarHeaderBg: theme.centerChannelBg,
            sidebarTeamBarBg: theme.centerChannelBg,
            sidebarText: theme.centerChannelColor,
            sidebarUnreadText: theme.centerChannelColor,
            sidebarTextActiveColor: theme.centerChannelColor,
            sidebarHeaderTextColor: theme.centerChannelColor,
            sidebarTextActiveBorder: theme.buttonBg,
            mentionBg: theme.buttonBg,
            mentionColor: theme.buttonColor,
        };
        homeThemes.set(theme, homeTheme);
        originalThemes.set(homeTheme, theme);
    }

    return homeTheme;
};

/**
 * The theme as the user picked it, for screens that save or compare it.
 */
export const getOriginalTheme = (theme: Theme): Theme => originalThemes.get(theme) ?? theme;
