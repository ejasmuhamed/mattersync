// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {type ReactNode} from 'react';
import {View} from 'react-native';

import {PROFILE_PICTURE_SIZE} from '@constants/view';
import {makeStyleSheetFromTheme} from '@utils/theme';

import {BUBBLE_PADDING_HORIZONTAL} from './utils';

type Props = {
    avatar?: ReactNode;
    children: ReactNode;
    failed?: ReactNode;
    footer?: ReactNode;
    hasAvatarGutter: boolean;
    header?: ReactNode;
    isFirstOfRun: boolean;
    isInlineMeta: boolean;
    isJumboEmoji: boolean;
    isOwn: boolean;
    isWide: boolean;
    meta: ReactNode;
    reactions?: ReactNode;
    theme: Theme;
    width: number;
};

const RADIUS = 18;
const TAIL_RADIUS = 4;

// The theme received here is the bubble's own, see getBubbleTheme.
const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    row: {
        flexDirection: 'row',
        marginTop: 2,
    },
    rowOwn: {
        justifyContent: 'flex-end',
    },
    rowFirst: {
        marginTop: 8,
    },
    gutter: {
        marginRight: 8,
        width: PROFILE_PICTURE_SIZE,
    },
    failed: {
        justifyContent: 'center',
        marginRight: 8,
    },
    column: {
        alignItems: 'flex-start',
        flexShrink: 1,
    },
    columnOwn: {
        alignItems: 'flex-end',
    },
    bubble: {
        backgroundColor: theme.centerChannelBg,
        borderRadius: RADIUS,
        maxWidth: '100%',
        paddingHorizontal: BUBBLE_PADDING_HORIZONTAL,
        paddingVertical: 6,
    },
    jumbo: {
        backgroundColor: 'transparent',
        paddingHorizontal: 0,
        paddingVertical: 0,
    },
    tailOwn: {
        borderTopRightRadius: TAIL_RADIUS,
    },
    tailOther: {
        borderTopLeftRadius: TAIL_RADIUS,
    },
    inline: {
        alignItems: 'flex-end',
        flexDirection: 'row',
    },
    reactions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: -6,
        paddingHorizontal: 8,
        rowGap: 4,
    },
    reactionsOwn: {
        justifyContent: 'flex-end',
    },
    footer: {
        alignItems: 'center',
        flexDirection: 'row',
    },
}));

/**
 * Chat bubble chrome around a post: side, tail, avatar gutter, time, reactions and thread footer.
 */
const PostBubble = ({
    avatar, children, failed, footer, hasAvatarGutter, header, isFirstOfRun, isInlineMeta,
    isJumboEmoji, isOwn, isWide, meta, reactions, theme, width,
}: Props) => {
    const styles = getStyleSheet(theme);
    const tailStyle = isOwn ? styles.tailOwn : styles.tailOther;

    return (
        <View style={[styles.row, isOwn && styles.rowOwn, isFirstOfRun && styles.rowFirst]}>
            {hasAvatarGutter && <View style={styles.gutter}>{avatar}</View>}
            {Boolean(failed) && <View style={styles.failed}>{failed}</View>}
            <View style={[styles.column, isOwn && styles.columnOwn, {maxWidth: width}]}>
                <View
                    testID={isOwn ? 'post_bubble.own' : 'post_bubble.other'}
                    style={[
                        styles.bubble,
                        isFirstOfRun && tailStyle,
                        isWide && {width},
                        isJumboEmoji && styles.jumbo,
                    ]}
                >
                    {header}
                    <View style={isInlineMeta && styles.inline}>
                        {children}
                        {meta}
                    </View>
                </View>
                {Boolean(reactions) && (
                    <View style={[styles.reactions, isOwn && styles.reactionsOwn]}>
                        {reactions}
                    </View>
                )}
                {Boolean(footer) && <View style={styles.footer}>{footer}</View>}
            </View>
        </View>
    );
};

export default PostBubble;
