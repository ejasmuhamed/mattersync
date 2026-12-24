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
import PostPriorityAction from './post_priority_action';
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
    isPostPriorityEnabled: boolean;
    isBoREnabled: boolean;
    canShowPostPriority?: boolean;
    canShowSlashCommands?: boolean;
    canShowEmojiPicker?: boolean;
    maxFileCount: number;
    showAttachLogs?: boolean;
    location?: AvailableScreens;

    // Draft Handler
    value: string;
    updateValue: (value: string) => void;
    addFiles: (file: FileInfo[]) => void;
    sendVoiceMessage?: (files: FileInfo[]) => void;
    postPriority: PostPriority;
    updatePostPriority: (postPriority: PostPriority) => void;
    postBoRConfig?: PostBoRConfig;
    updatePostBoRStatus?: (config: PostBoRConfig) => void;
    focus: () => void;

    /** Lays the actions out around the message input. Without it (e.g. when editing a post) they render as a plain toolbar. */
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
    isPostPriorityEnabled,
    isBoREnabled,
    canShowSlashCommands = true,
    canShowPostPriority,
    canShowEmojiPicker = true,
    maxFileCount,
    showAttachLogs,
    updateValue,
    addFiles,
    sendVoiceMessage,
    postPriority,
    updatePostPriority,
    focus,
    updatePostBoRStatus,
    postBoRConfig,
    location,
    composer,
}: Props) {
    const currentCall = useCurrentCall();
    const atDisabled = value.endsWith('@');
    const slashDisabled = value.length > 0;
    const showBoRAction = isBoREnabled && updatePostBoRStatus && location === Screens.CHANNEL;

    const atInputActionTestID = `${testID}.at_input_action`;
    const slashInputActionTestID = `${testID}.slash_input_action`;
    const emojiActionTestID = `${testID}.emoji_action`;
    const attachmentActionTestID = `${testID}.attachment_action`;
    const aiRewriteActionTestID = `${testID}.ai_rewrite_action`;
    const postPriorityActionTestID = `${testID}.post_priority_action`;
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
    const slashAction = canShowSlashCommands && (
        <InputAction
            testID={slashInputActionTestID}
            disabled={slashDisabled}
            inputType='slash'
            updateValue={updateValue}
            focus={focus}
        />
    );
    const emojiAction = canShowEmojiPicker && (
        <EmojiAction
            testID={emojiActionTestID}
        />
    );
    const messageActions = (
        <>
            {isAgentsEnabled && (
                <AIRewriteAction
                    testID={aiRewriteActionTestID}
                    value={value}
                    updateValue={updateValue}
                />
            )}
            {isPostPriorityEnabled && canShowPostPriority && (
                <PostPriorityAction
                    testID={postPriorityActionTestID}
                    postPriority={postPriority}
                    updatePostPriority={updatePostPriority}
                />
            )}
            {showBoRAction &&
                <BoRQuickAction
                    testId={borPriorityActionTestID}
                    postBoRConfig={postBoRConfig}
                    updatePostBoRStatus={updatePostBoRStatus}
                />
            }
        </>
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
                extraActions={
                    <>
                        {atAction}
                        {slashAction}
                        {messageActions}
                    </>
                }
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
            {slashAction}
            {emojiAction}
            {messageActions}
        </ScrollView>
    );
}
