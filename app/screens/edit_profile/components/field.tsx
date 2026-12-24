// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {type ComponentProps, memo, useCallback, useImperativeHandle, useRef} from 'react';
import {useIntl} from 'react-intl';
import {Platform, Pressable, Text, TextInput, type TextInputProps} from 'react-native';

import FloatingTextInput from '@components/floating_input/floating_text_input_label';
import {useTheme} from '@context/theme';
import {changeOpacity, getKeyboardAppearanceFromTheme, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

export type FieldProps = {
    isDisabled?: boolean;
    fieldKey: string;
    label: string;
    maxLength?: number;
    onTextChange: (fieldKey: string, value: string) => void;
    isOptional?: boolean;
    testID: string;
    error?: string;
    value: string;
    fieldRef: ComponentProps<typeof FloatingTextInput>['ref'];
    onFocusNextField: (fieldKey: string) => void;
    returnKeyType: TextInputProps['returnKeyType'];
    blurOnSubmit: TextInputProps['blurOnSubmit'];
    enablesReturnKeyAutomatically: TextInputProps['enablesReturnKeyAutomatically'];
    keyboardType?: TextInputProps['keyboardType'];
};

const getStyleSheet = makeStyleSheetFromTheme((theme) => {
    return {
        container: {
            paddingVertical: 10,
        },
        label: {
            color: changeOpacity(theme.centerChannelColor, 0.64),
            ...typography('Body', 75),
        },
        input: {
            color: theme.centerChannelColor,
            marginTop: 2,
            minHeight: 24,
            padding: 0,
            ...typography('Body', 200),
            lineHeight: undefined,
        },
        disabled: {
            color: changeOpacity(theme.centerChannelColor, 0.56),
        },
        error: {
            color: theme.errorTextColor,
            marginTop: 4,
            ...typography('Body', 75),
        },
    };
});

const Field = ({
    fieldKey,
    isDisabled = false,
    isOptional = false,
    keyboardType = 'default',
    label,
    maxLength,
    onTextChange,
    testID,
    value,
    fieldRef,
    error,
    onFocusNextField,
    ...textInputProps
}: FieldProps) => {
    const theme = useTheme();
    const intl = useIntl();
    const inputRef = useRef<TextInput>(null);
    const styles = getStyleSheet(theme);

    useImperativeHandle(fieldRef, () => ({
        blur: () => inputRef.current?.blur(),
        focus: () => inputRef.current?.focus(),
        isFocused: () => inputRef.current?.isFocused() || false,
    }), []);

    const focus = useCallback(() => inputRef.current?.focus(), []);

    const onChangeText = useCallback((text: string) => onTextChange(fieldKey, text), [fieldKey, onTextChange]);

    const onSubmitEditing = useCallback(() => {
        onFocusNextField(fieldKey);
    }, [fieldKey, onFocusNextField]);

    const keyboard = (Platform.OS === 'android' && keyboardType === 'url') ? 'default' : keyboardType;

    const optionalText = intl.formatMessage({id: 'channel_modal.optional', defaultMessage: '(optional)'});

    const formattedLabel = isOptional ? `${label} ${optionalText}` : label;
    const fieldInputTestId = isDisabled ? `${testID}.input.disabled` : `${testID}.input`;

    return (
        <Pressable
            accessible={false}
            disabled={isDisabled}
            onPress={focus}
            testID={testID}
            style={styles.container}
        >
            <Text style={styles.label}>{formattedLabel}</Text>
            <TextInput
                accessibilityLabel={formattedLabel}
                autoCapitalize='none'
                autoCorrect={false}
                disableFullscreenUI={true}
                editable={!isDisabled}
                keyboardAppearance={getKeyboardAppearanceFromTheme(theme)}
                keyboardType={keyboard}
                maxLength={maxLength}
                onChangeText={onChangeText}
                onSubmitEditing={onSubmitEditing}
                ref={inputRef}
                style={[styles.input, isDisabled && styles.disabled]}
                testID={fieldInputTestId}
                underlineColorAndroid='transparent'
                value={value}
                {...textInputProps}
            />
            {Boolean(error) &&
            <Text
                style={styles.error}
                testID={`${fieldInputTestId}.error`}
            >
                {error}
            </Text>
            }
        </Pressable>
    );
};

export default memo(Field);
