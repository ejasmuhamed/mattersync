// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback, useEffect, useMemo} from 'react';
import {useIntl} from 'react-intl';
import {ScrollView, type StyleProp, type ViewStyle} from 'react-native';

import {updateDraftMessage, updateDraftPriority} from '@actions/local/draft';
import {PRIORITY_REGEX} from '@constants/autocomplete';
import {PostPriorityColors, PostPriorityType} from '@constants/post';
import {useServerUrl} from '@context/server';
import {postPriorityLabels as labels} from '@utils/post_priority';

import PrioritySuggestionItem, {type PrioritySuggestionItemProps} from './priority_suggestion_item';

type Option = Omit<PrioritySuggestionItemProps, 'onPress'>;

export type PrioritySuggestionProps = {
    channelId: string;
    cursorPosition: number;
    isPersistentNotificationsEnabled: boolean;
    isPostAcknowledgementEnabled: boolean;
    isPostPriorityEnabled: boolean;
    listStyle: StyleProp<ViewStyle>;
    nestedScrollEnabled?: boolean;
    onShowingChange: (showing: boolean) => void;
    persistentNotificationInterval: number;
    postPriority: PostPriority;
    rootId?: string;
    updateValue: (value: string) => void;
    value: string;
}

const emptyOptions: Option[] = [];

const PrioritySuggestion = ({
    channelId,
    cursorPosition,
    isPersistentNotificationsEnabled,
    isPostAcknowledgementEnabled,
    isPostPriorityEnabled,
    listStyle,
    nestedScrollEnabled = false,
    onShowingChange,
    persistentNotificationInterval,
    postPriority,
    rootId = '',
    updateValue,
    value,
}: PrioritySuggestionProps) => {
    const intl = useIntl();
    const serverUrl = useServerUrl();

    // Commands take over the whole message, so what is typed after them is not a priority.
    const match = isPostPriorityEnabled && !value.startsWith('/') && value.substring(0, cursorPosition).match(PRIORITY_REGEX);
    const term = match ? match[2].toLowerCase() : null;

    const options = useMemo(() => {
        if (term === null) {
            return emptyOptions;
        }

        const {priority, requested_ack: requestedAck, persistent_notifications: persistentNotifications} = postPriority;
        const all: Option[] = [
            {
                icon: 'alert-circle-outline',
                iconColor: PostPriorityColors.IMPORTANT,
                id: 'important',
                label: intl.formatMessage(labels.important.label),
                selected: priority === PostPriorityType.IMPORTANT,
                value: {...postPriority, priority: PostPriorityType.IMPORTANT, persistent_notifications: undefined},
            },
            {
                icon: 'alert-outline',
                iconColor: PostPriorityColors.URGENT,
                id: 'urgent',
                label: intl.formatMessage(labels.urgent.label),
                selected: priority === PostPriorityType.URGENT,
                value: {...postPriority, priority: PostPriorityType.URGENT},
            },
        ];

        if (priority) {
            all.push({
                icon: 'message-text-outline',
                id: 'standard',
                label: intl.formatMessage(labels.standard.label),
                selected: false,
                value: {...postPriority, priority: PostPriorityType.STANDARD, persistent_notifications: undefined},
            });
        }

        if (isPostAcknowledgementEnabled) {
            all.push({
                description: intl.formatMessage(labels.requestAck.description),
                icon: 'check-circle-outline',
                id: 'requested_ack',
                label: intl.formatMessage(labels.requestAck.label),
                selected: Boolean(requestedAck),
                value: {...postPriority, requested_ack: !requestedAck},
            });
        }

        if (isPersistentNotificationsEnabled && priority === PostPriorityType.URGENT) {
            all.push({
                description: intl.formatMessage(labels.persistentNotifications.description, {interval: persistentNotificationInterval}),
                icon: 'bell-ring-outline',
                id: 'persistent_notifications',
                label: intl.formatMessage(labels.persistentNotifications.label),
                selected: Boolean(persistentNotifications),
                value: {...postPriority, persistent_notifications: !persistentNotifications},
            });
        }

        return all.filter(({label}) => label.toLowerCase().startsWith(term));
    }, [intl, isPersistentNotificationsEnabled, isPostAcknowledgementEnabled, persistentNotificationInterval, postPriority, term]);

    const showing = options.length > 0;
    useEffect(() => {
        onShowingChange(showing);
    }, [onShowingChange, showing]);

    const selectPriority = useCallback(async (priority: PostPriority) => {
        const newValue = value.substring(0, cursorPosition).replace(PRIORITY_REGEX, '$1') + value.substring(cursorPosition);
        updateValue(newValue);

        // Saving an empty message deletes the draft, so the priority has to be stored after it.
        await updateDraftMessage(serverUrl, channelId, rootId, newValue);
        await updateDraftPriority(serverUrl, channelId, rootId, priority);
    }, [channelId, cursorPosition, rootId, serverUrl, updateValue, value]);

    if (!showing) {
        return null;
    }

    return (
        <ScrollView
            keyboardShouldPersistTaps='always'
            nestedScrollEnabled={nestedScrollEnabled}
            style={listStyle}
            testID='autocomplete.priority_suggestion.list'
        >
            {options.map((option) => (
                <PrioritySuggestionItem
                    key={option.id}
                    {...option}
                    onPress={selectPriority}
                />
            ))}
        </ScrollView>
    );
};

export default PrioritySuggestion;
