// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {type ReactNode} from 'react';
import {ScrollView, View} from 'react-native';

import {useTheme} from '@context/theme';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';

const ROW_HEIGHT = 40;

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    row: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 8,
    },
    input: {
        flex: 1,
        minHeight: ROW_HEIGHT,
        borderRadius: ROW_HEIGHT / 2,
        backgroundColor: changeOpacity(theme.centerChannelColor, 0.08),
        overflow: 'hidden',
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
    },
    text: {
        flex: 1,
    },
    mainAction: {
        width: ROW_HEIGHT,
        height: ROW_HEIGHT,
    },

    // Not `display: none`: the recording bar is a modal that takes its layout from this view, and it is still
    // on screen for a moment after the finished recording has been added to the message.
    voiceHidden: {
        position: 'absolute',
        opacity: 0,
    },
    extras: {
        flexGrow: 0,
        marginTop: 2,
    },
    extrasHidden: {
        display: 'none',
    },
}));

type Props = {
    testID?: string;

    /** Labels and attachment previews, shown above the text inside the input. */
    inputHeader?: ReactNode;
    input: ReactNode;
    attachmentAction: ReactNode;
    emojiAction?: ReactNode;
    voiceAction: ReactNode;
    sendAction: ReactNode;
    extraActions?: ReactNode;
    showSend: boolean;
    showExtras: boolean;
};

/**
 * The chat-style message box: attachment button, rounded input, and a single microphone or send button.
 */
const ChatComposer = ({
    testID,
    inputHeader,
    input,
    attachmentAction,
    emojiAction,
    voiceAction,
    sendAction,
    extraActions,
    showSend,
    showExtras,
}: Props) => {
    const theme = useTheme();
    const style = getStyleSheet(theme);

    return (
        <View testID={testID}>
            <View style={style.row}>
                {attachmentAction}
                <View style={style.input}>
                    {inputHeader}
                    <View style={style.inputRow}>
                        <View style={style.text}>
                            {input}
                        </View>
                        {emojiAction}
                    </View>
                </View>
                <View style={style.mainAction}>
                    <View
                        testID={`${testID}.voice_container`}
                        style={showSend && style.voiceHidden}
                        pointerEvents={showSend ? 'none' : 'auto'}
                        accessibilityElementsHidden={showSend}
                        importantForAccessibility={showSend ? 'no-hide-descendants' : 'auto'}
                    >
                        {voiceAction}
                    </View>
                    {showSend && sendAction}
                </View>
            </View>

            {/* Stays mounted while hidden, so pickers opened from here survive the input losing focus. */}
            {Boolean(extraActions) && (
                <ScrollView
                    testID={`${testID}.extras`}
                    horizontal={true}
                    keyboardShouldPersistTaps='handled'
                    showsHorizontalScrollIndicator={false}
                    style={[style.extras, !showExtras && style.extrasHidden]}
                >
                    {extraActions}
                </ScrollView>
            )}
        </View>
    );
};

export default ChatComposer;
