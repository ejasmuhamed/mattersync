// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';

import FormattedText from '@components/formatted_text';
import {useTheme} from '@context/theme';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

const getStyles = makeStyleSheetFromTheme((theme: Theme) => ({
    text: {
        ...typography('Body', 75),
        color: changeOpacity(theme.centerChannelColor, 0.64),
        paddingVertical: 16,
        textAlign: 'center',
    },
}));

function EndOfList() {
    const theme = useTheme();
    const styles = getStyles(theme);

    return (
        <FormattedText
            id='threads.end_of_list'
            defaultMessage='End of list'
            style={styles.text}
        />
    );
}

export default EndOfList;
