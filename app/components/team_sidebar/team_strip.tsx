// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {View} from 'react-native';

import {makeStyleSheetFromTheme} from '@utils/theme';

import TeamList from './team_list';

const getStyleSheet = makeStyleSheetFromTheme(() => ({
    container: {
        height: 62,
    },
}));

type Props = {
    theme: Theme;
}

/** The teams in one row above the chats, for phones where a side column would squeeze the list. */
const TeamStrip = ({theme}: Props) => {
    const styles = getStyleSheet(theme);

    return (
        <View style={styles.container}>
            <TeamList
                horizontal={true}
                testID='team_strip.team_list'
            />
        </View>
    );
};

export default TeamStrip;
