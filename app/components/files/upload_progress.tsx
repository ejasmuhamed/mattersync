// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback, useEffect, useState} from 'react';
import {useIntl} from 'react-intl';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import Svg, {Circle} from 'react-native-svg';

import {cancelPostUploads} from '@actions/remote/post_uploads';
import CompassIcon from '@components/compass_icon';
import DraftUploadManager from '@managers/draft_upload_manager';

type Props = {
    clientId: string;
    isOverMedia: boolean;
    postId: string;
};

const SIZE = 48;
const STROKE = 3;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// Shows from the start that something is happening, before the first bytes are reported.
const MIN_PROGRESS = 0.05;
const HIT_SLOP = {top: 8, bottom: 8, left: 8, right: 8};

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'flex-end',
        justifyContent: 'center',
        paddingRight: 8,
    },
    media: {
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.24)',
        borderRadius: 5,
        paddingRight: 0,
    },
    button: {
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.56)',
        borderRadius: SIZE / 2,
        height: SIZE,
        justifyContent: 'center',
        width: SIZE,
    },
    ring: {
        ...StyleSheet.absoluteFillObject,
        transform: [{rotate: '-90deg'}],
    },
});

const UploadProgress = ({clientId, isOverMedia, postId}: Props) => {
    const intl = useIntl();
    const [progress, setProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(() => DraftUploadManager.isUploading(clientId));

    useEffect(() => {
        let isMounted = true;
        const removeHandler = DraftUploadManager.registerProgressHandler(clientId, setProgress);
        DraftUploadManager.waitForUpload(clientId).then(() => {
            if (isMounted) {
                setIsUploading(false);
            }
        });

        return () => {
            isMounted = false;
            removeHandler?.();
        };
    }, [clientId]);

    const onCancel = useCallback(() => cancelPostUploads(postId), [postId]);

    if (!isUploading) {
        return null;
    }

    const visibleProgress = Math.min(Math.max(progress, MIN_PROGRESS), 1);

    return (
        <View
            pointerEvents='box-none'
            style={[styles.container, isOverMedia && styles.media]}
            testID='file_upload_progress'
        >
            <TouchableOpacity
                accessibilityLabel={intl.formatMessage({id: 'file_upload.cancel', defaultMessage: 'Cancel upload'})}
                accessibilityRole='button'
                accessibilityValue={{min: 0, max: 100, now: Math.round(progress * 100)}}
                hitSlop={HIT_SLOP}
                onPress={onCancel}
                style={styles.button}
                testID='file_upload_progress.cancel'
            >
                <View style={styles.ring}>
                    <Svg
                        height={SIZE}
                        width={SIZE}
                    >
                        <Circle
                            cx={SIZE / 2}
                            cy={SIZE / 2}
                            fill='none'
                            r={RADIUS}
                            stroke='rgba(255, 255, 255, 0.32)'
                            strokeWidth={STROKE}
                        />
                        <Circle
                            cx={SIZE / 2}
                            cy={SIZE / 2}
                            fill='none'
                            r={RADIUS}
                            stroke='#fff'
                            strokeDasharray={CIRCUMFERENCE}
                            strokeDashoffset={CIRCUMFERENCE * (1 - visibleProgress)}
                            strokeLinecap='round'
                            strokeWidth={STROKE}
                        />
                    </Svg>
                </View>
                <CompassIcon
                    color='#fff'
                    name='close'
                    size={22}
                />
            </TouchableOpacity>
        </View>
    );
};

export default UploadProgress;
