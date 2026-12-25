// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback, useMemo, useState} from 'react';
import {useIntl} from 'react-intl';
import {type LayoutChangeEvent, Platform, ScrollView, StyleSheet} from 'react-native';
import Animated, {useAnimatedReaction, useAnimatedStyle} from 'react-native-reanimated';
import {type Edge, SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import {scheduleOnRN} from 'react-native-worklets';

import RewritingIndicator from '@agents/components/rewriting_indicator';
import {Screens} from '@constants';
import {useKeyboardState} from '@context/keyboard_state';
import {useServerUrl} from '@context/server';
import {useTheme} from '@context/theme';
import {useIsTablet} from '@hooks/device';
import {usePersistentNotificationProps} from '@hooks/persistent_notification_props';
import {useSendVoiceMessage} from '@hooks/send_voice_message';
import {navigateToScreen} from '@screens/navigation';
import CallbackStore from '@store/callback_store';
import {useCurrentScreen} from '@store/navigation_store';
import {persistentNotificationsConfirmation} from '@utils/post';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';

import PostInput from '../post_input';
import QuickActions from '../quick_actions';
import SendAction from '../send_button';
import Typing from '../typing';
import Uploads from '../uploads';

import Header from './header';

import type {AvailableScreens} from '@typings/screens/navigation';

export type Props = {
    testID?: string;
    channelId: string;
    channelType?: ChannelType;
    channelName?: string;
    rootId?: string;
    currentUserId: string;
    location?: AvailableScreens;

    // Post Props
    postPriority: PostPriority;
    postBoRConfig?: PostBoRConfig;
    updatePostBoRStatus: (config: PostBoRConfig) => void;
    persistentNotificationInterval: number;
    persistentNotificationMaxRecipients: number;

    // Cursor Position Handler
    updateCursorPosition: React.Dispatch<React.SetStateAction<number>>;
    cursorPosition: number;

    // Send Handler
    sendMessage: (schedulingInfo?: SchedulingInfo) => Promise<void | {data?: boolean; error?: unknown}>;
    canSend: boolean;
    maxMessageLength: number;

    // Draft Handler
    files: FileInfo[];
    value: string;
    uploadFileError: React.ReactNode;
    updateValue: React.Dispatch<React.SetStateAction<string>>;
    addFiles: (files: FileInfo[]) => void;
    updatePostInputTop: (top: number) => void;
    setIsFocused: (isFocused: boolean) => void;
    scheduledPostsEnabled: boolean;
}

const KEYBOARD_GAP = 6;

const SAFE_AREA_VIEW_EDGES: Edge[] = ['left', 'right'];

const getStyleSheet = makeStyleSheetFromTheme((theme) => {
    return {
        inputContainer: {
            flex: 1,
            flexDirection: 'column',
        },
        inputContentContainer: {
            alignItems: 'stretch',
            paddingBottom: KEYBOARD_GAP,
            paddingHorizontal: 8,
            paddingTop: 12,
        },
        inputContentLowered: {
            paddingBottom: 0,
        },
        inputWrapper: {
            alignItems: 'flex-end',
            flexDirection: 'row',
            justifyContent: 'center',
            backgroundColor: theme.centerChannelBg,
            borderTopWidth: StyleSheet.hairlineWidth,
            borderColor: changeOpacity(theme.centerChannelColor, 0.20),
        },
    };
});

function DraftInput({
    testID,
    channelId,
    channelType,
    channelName,
    currentUserId,
    files,
    maxMessageLength,
    rootId = '',
    value,
    uploadFileError,
    sendMessage,
    canSend,
    updateValue,
    addFiles,
    updateCursorPosition,
    cursorPosition,
    updatePostInputTop,
    postPriority,
    updatePostBoRStatus,
    persistentNotificationInterval,
    persistentNotificationMaxRecipients,
    setIsFocused,
    scheduledPostsEnabled,
    postBoRConfig,
    location,
}: Props) {
    const intl = useIntl();
    const serverUrl = useServerUrl();
    const theme = useTheme();
    const isTablet = useIsTablet();
    const currentScreen = useCurrentScreen();
    const [layoutHeight, setLayoutHeight] = React.useState(0);
    const {bottom} = useSafeAreaInsets();
    const {inputRef, stateContext, blurAndDismissKeyboard, showInputAccessoryView} = useKeyboardState();
    const [isInputFocused, setIsInputFocused] = useState(false);

    const handleFocusChange = useCallback((isFocused: boolean) => {
        setIsInputFocused(isFocused);
        setIsFocused(isFocused);
    }, [setIsFocused]);

    const focus = useCallback(() => {
        inputRef.current?.focus();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const edges = useMemo<Edge[]>(() => {
        if (isTablet && currentScreen === Screens.CHANNEL_LIST) {
            return ['left', 'right'];
        }

        return SAFE_AREA_VIEW_EDGES;
    }, [isTablet, currentScreen]);

    const handleLayout = useCallback((e: LayoutChangeEvent) => {
        const {height} = e.nativeEvent.layout;
        setLayoutHeight(height);

        // Android tracks the input top from the keyboard animation instead, see below.
        if (Platform.OS === 'ios') {
            updatePostInputTop(height + bottom);
        }
    }, [bottom, updatePostInputTop]);

    // Render
    const postInputTestID = `${testID}.post.input`;
    const quickActionsTestID = `${testID}.quick_actions`;
    const sendActionTestID = `${testID}.send_action`;
    const style = getStyleSheet(theme);

    const {persistentNotificationsEnabled, noMentionsError, mentionsList} = usePersistentNotificationProps({
        value,
        channelType,
        postPriority,
    });

    const handleSendMessage = useCallback(async (schedulingInfoParam?: SchedulingInfo) => {
        const schedulingInfo = (schedulingInfoParam && 'scheduled_at' in schedulingInfoParam) ? schedulingInfoParam : undefined;

        if (persistentNotificationsEnabled) {
            const sendMessageWithScheduledPost = () => sendMessage(schedulingInfo);
            await persistentNotificationsConfirmation(serverUrl, value, mentionsList, intl, sendMessageWithScheduledPost, persistentNotificationMaxRecipients, persistentNotificationInterval, currentUserId, channelName, channelType);
            return Promise.resolve();
        }
        return sendMessage(schedulingInfo);
    }, [persistentNotificationsEnabled, serverUrl, value, mentionsList, intl, sendMessage, persistentNotificationMaxRecipients, persistentNotificationInterval, currentUserId, channelName, channelType]);

    const handleShowScheduledPostOptions = useCallback(async () => {
        if (!scheduledPostsEnabled) {
            return;
        }

        await blurAndDismissKeyboard();
        CallbackStore.setCallback<((schedulingInfo: SchedulingInfo) => Promise<void | {data?: boolean; error?: unknown}>)>(handleSendMessage);
        navigateToScreen(Screens.SCHEDULED_POST_OPTIONS, {hasFiles: files.length > 0});
    }, [blurAndDismissKeyboard, files.length, handleSendMessage, scheduledPostsEnabled]);

    const sendActionDisabled = !canSend || noMentionsError;

    const {sendVoiceMessage} = useSendVoiceMessage({
        channelId,
        rootId,
        files,
        canSend: !sendActionDisabled,
        addFiles,
        send: handleSendMessage,
    });

    // The emoji picker replaces the keyboard, so the row must not collapse and shift the input when it opens.
    const isKeyboardAreaOpen = isInputFocused || showInputAccessoryView;
    const showExtras = isKeyboardAreaOpen || value.length > 0 || files.length > 0;

    // Above a home indicator there is already free space, so the row sits lower and moves up as the keyboard
    // or emoji picker rises. Moved rather than padded, so that the message box never changes height.
    const isLowered = bottom > 0;
    const rowStyle = useAnimatedStyle(() => {
        const keyboardHeight = Math.max(stateContext.postInputTranslateY.value, 0);
        return {transform: [{translateY: isLowered ? -Math.min(keyboardHeight, KEYBOARD_GAP) : 0}]};
    }, [isLowered, stateContext.postInputTranslateY]);

    useAnimatedReaction(
        () => stateContext.postInputTranslateY.value,
        (translateY) => {
            if (Platform.OS === 'android') {
                scheduleOnRN(updatePostInputTop, layoutHeight + translateY + (2 * bottom));
            }
        },
        [layoutHeight, updatePostInputTop, bottom, stateContext.postInputTranslateY],
    );

    return (
        <>
            <RewritingIndicator/>
            <Typing
                channelId={channelId}
                rootId={rootId}
            />
            <SafeAreaView
                edges={edges}
                onLayout={handleLayout}
                style={style.inputWrapper}
                testID={testID}
            >
                <ScrollView
                    style={style.inputContainer}
                    contentContainerStyle={[style.inputContentContainer, isLowered && style.inputContentLowered]}
                    keyboardShouldPersistTaps={'always'}
                    scrollEnabled={false}
                    showsVerticalScrollIndicator={false}
                    showsHorizontalScrollIndicator={false}
                    pinchGestureEnabled={false}
                    overScrollMode={'never'}
                    disableScrollViewPanResponder={true}
                >
                    <Animated.View style={rowStyle}>
                        <QuickActions
                            key={`${serverUrl}:${channelId}:${rootId}`}
                            testID={quickActionsTestID}
                            channelId={channelId}
                            fileCount={files.length}
                            addFiles={addFiles}
                            sendVoiceMessage={sendVoiceMessage}
                            updateValue={updateValue}
                            value={value}
                            postBoRConfig={postBoRConfig}
                            updatePostBoRStatus={updatePostBoRStatus}
                            focus={focus}
                            location={location}
                            composer={{
                                canSend: !sendActionDisabled,
                                showExtras,
                                inputHeader: (
                                    <>
                                        <Header
                                            noMentionsError={noMentionsError}
                                            postPriority={postPriority}
                                            postBoRConfig={postBoRConfig}
                                        />
                                        <Uploads
                                            currentUserId={currentUserId}
                                            files={files}
                                            uploadFileError={uploadFileError}
                                            channelId={channelId}
                                            rootId={rootId}
                                        />
                                    </>
                                ),
                                input: (
                                    <PostInput
                                        testID={postInputTestID}
                                        channelId={channelId}
                                        maxMessageLength={maxMessageLength}
                                        rootId={rootId}
                                        cursorPosition={cursorPosition}
                                        updateCursorPosition={updateCursorPosition}
                                        updateValue={updateValue}
                                        value={value}
                                        addFiles={addFiles}
                                        sendMessage={handleSendMessage}
                                        setIsFocused={handleFocusChange}
                                    />
                                ),
                                sendAction: (
                                    <SendAction
                                        testID={sendActionTestID}
                                        disabled={sendActionDisabled}
                                        sendMessage={handleSendMessage}
                                        showScheduledPostOptions={handleShowScheduledPostOptions}
                                        scheduledPostEnabled={scheduledPostsEnabled}
                                    />
                                ),
                            }}
                        />
                    </Animated.View>
                </ScrollView>
            </SafeAreaView>
        </>
    );
}

export default DraftInput;
