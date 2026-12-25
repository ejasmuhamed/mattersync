// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {act, fireEvent, screen} from '@testing-library/react-native';
import React from 'react';

import {cancelPostUploads} from '@actions/remote/post_uploads';
import DraftUploadManager from '@managers/draft_upload_manager';
import {renderWithIntl} from '@test/intl-test-helper';

import UploadProgress from './upload_progress';

jest.mock('@actions/remote/post_uploads', () => ({cancelPostUploads: jest.fn()}));

describe('UploadProgress', () => {
    const props = {clientId: 'client1', isOverMedia: true, postId: 'pending1'};

    afterEach(() => jest.restoreAllMocks());

    it('should follow the upload, cancel it when pressed, and disappear once it is done', async () => {
        let onProgress: (progress: number, bytes: number) => void = () => undefined;
        let finish: () => void = () => undefined;
        jest.spyOn(DraftUploadManager, 'isUploading').mockReturnValue(true);
        jest.spyOn(DraftUploadManager, 'registerProgressHandler').mockImplementation((_, callback) => {
            onProgress = callback;
            return jest.fn();
        });
        jest.spyOn(DraftUploadManager, 'waitForUpload').mockReturnValue(new Promise((resolve) => {
            finish = () => resolve(undefined);
        }));

        renderWithIntl(<UploadProgress {...props}/>);
        act(() => onProgress(0.4, 40));
        const button = screen.getByTestId('file_upload_progress.cancel');
        expect(button.props.accessibilityValue.now).toBe(40);

        fireEvent.press(button);
        expect(cancelPostUploads).toHaveBeenCalledWith('pending1');

        await act(async () => finish());
        expect(screen.queryByTestId('file_upload_progress')).toBeNull();
    });

    it('should show nothing for a file that already uploaded', async () => {
        jest.spyOn(DraftUploadManager, 'isUploading').mockReturnValue(false);
        renderWithIntl(<UploadProgress {...props}/>);
        await act(async () => undefined);
        expect(screen.queryByTestId('file_upload_progress')).toBeNull();
    });
});
