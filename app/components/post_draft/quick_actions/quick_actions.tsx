// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {type ReactNode} from 'react';
import {ScrollView, StyleSheet} from 'react-native';

import AIRewriteAction from '@agents/components/ai_rewrite_action';
import {useCurrentCall} from '@calls/state';
import BoRQuickAction from '@components/post_draft/quick_actions/bor_quick_action';
import {Screens} from '@constants';

import AttachmentAction from './attachment_quick_action';
import ChatComposer from './chat_composer';
import EmojiAction from './emoji_quick_action';
import InputAction from './input_quick_action';
import VoiceMessageAction from './voice_message_action';

import type {AvailableScreens} from '@typings/screens/navigation';

type ComposerSlots = {
    input: ReactNode;
    inputHeader?: ReactNode;
    sendAction: ReactNode;

    /** Whether the draft can be sent as it is. */
    canSend: boolean;
    showExtras: boolean;
};

type Props = {
    testID?: string;
    canUploadFiles: boolean;
    fileCount: number;
    isAgentsEnabled: boolean;
    isBoREnabled: boolean;
    canShowEmojiPicker?: boolean;
    maxFileCount: number;
    showAttachLogs?: boolean;
    location?: AvailableScreens;

    // Draft Handler
    value: string;
    updateValue: (value: string) => void;
    addFiles: (file: FileInfo[]) => void;
    sendVoiceMessage?: (files: FileInfo[]) => void;
    postBoRConfig?: PostBoRConfig;
    updatePostBoRStatus?: (config: PostBoRConfig) => void;
    focus: () => void;

    /** Lays the actions out around the message input, leaving out those that are typed (@, / and !). When not given (e.g. when editing a post) they render as a plain toolbar. */
    composer?: ComposerSlots;
}

export const QUICK_ACTIONS_HEIGHT = 44;

const style = StyleSheet.create({
    quickActionsContainer: {
        display: 'flex',
        flexDirection: 'row',
        height: QUICK_ACTIONS_HEIGHT,
        marginLeft: 8,
    },
    scroll: {
        flexGrow: 0,
        flexShrink: 1,
    },
    composerButton: {
        alignSelf: 'flex-end',
        marginRight: 0,
    },
});

export default function QuickActions({
    testID,
    canUploadFiles,
    value,
    fileCount,
    isAgentsEnabled,
    isBoREnabled,
    canShowEmojiPicker = true,
    maxFileCount,
    showAttachLogs,
    updateValue,
    addFiles,
    sendVoiceMessage,
    focus,
    updatePostBoRStatus,
    postBoRConfig,
    location,
    composer,
}: Props) {
    const currentCall = useCurrentCall();
    const atDisabled = value.endsWith('@');
    const showBoRAction = isBoREnabled && updatePostBoRStatus && location === Screens.CHANNEL;

    const atInputActionTestID = `${testID}.at_input_action`;
    const emojiActionTestID = `${testID}.emoji_action`;
    const attachmentActionTestID = `${testID}.attachment_action`;
    const aiRewriteActionTestID = `${testID}.ai_rewrite_action`;
    const borPriorityActionTestID = `${testID}.bor_action`;

    const uploadProps = {
        disabled: !canUploadFiles,
        fileCount,
        maxFileCount,
        maxFilesReached: fileCount >= maxFileCount,
        onUploadFiles: addFiles,
        showAttachLogs,
    };

    const voiceDisabled = !canUploadFiles || fileCount >= maxFileCount;
    const buttonStyle = composer ? style.composerButton : undefined;

    const attachmentAction = (
        <AttachmentAction
            testID={attachmentActionTestID}
            style={buttonStyle}
            {...uploadProps}
        />
    );
    const voiceAction = (
        <VoiceMessageAction
            testID={`${testID}.voice_message_action`}
            disabled={voiceDisabled}
            onUploadFiles={addFiles}
            onSendFiles={sendVoiceMessage}
            style={buttonStyle}
        />
    );
    const atAction = (
        <InputAction
            testID={atInputActionTestID}
            disabled={atDisabled}
            inputType='at'
            updateValue={updateValue}
            focus={focus}
        />
    );
    const emojiAction = canShowEmojiPicker && (
        <EmojiAction
            testID={emojiActionTestID}
        />
    );
    const aiRewriteAction = isAgentsEnabled && (
        <AIRewriteAction
            testID={aiRewriteActionTestID}
            value={value}
            updateValue={updateValue}
        />
    );
    const borAction = showBoRAction && (
        <BoRQuickAction
            testId={borPriorityActionTestID}
            postBoRConfig={postBoRConfig}
            updatePostBoRStatus={updatePostBoRStatus}
        />
    );

    if (composer) {
        const isEmpty = !value.trim() && fileCount === 0;
        const canRecord = !voiceDisabled && !currentCall;

        return (
            <ChatComposer
                testID={testID}
                inputHeader={composer.inputHeader}
                input={composer.input}
                attachmentAction={attachmentAction}
                emojiAction={emojiAction}
                voiceAction={voiceAction}
                sendAction={composer.sendAction}
                extraActions={(aiRewriteAction || borAction) && (
                    <>
                        {aiRewriteAction}
                        {borAction}
                    </>
                )}
                showSend={composer.canSend || !isEmpty || !canRecord}
                showExtras={composer.showExtras}
            />
        );
    }

    return (
        <ScrollView
            testID={testID}
            horizontal={true}
            keyboardShouldPersistTaps='handled'
            showsHorizontalScrollIndicator={false}
            style={style.scroll}
            contentContainerStyle={style.quickActionsContainer}
        >
            {attachmentAction}
            {voiceAction}
            {atAction}
            {emojiAction}
            {aiRewriteAction}
            {borAction}
        </ScrollView>
    );
}
