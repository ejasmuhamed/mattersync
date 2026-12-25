// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {Image} from 'react-native';

import DatabaseManager from '@database/manager';
import DraftUploadManager from '@managers/draft_upload_manager';
import {queryFilesForPost} from '@queries/servers/file';
import UploadingPostsStore from '@store/uploading_posts_store';
import {getFullErrorMessage} from '@utils/errors';
import {getClientIdFromUploadingFileId, getUploadingFileId, isImage, isUploadingFileId, pathWithPrefix} from '@utils/file';
import {logDebug} from '@utils/log';

import type FileModel from '@typings/database/models/servers/file';

/** Without its size, a picture shows as a tiny square until the server reports it. */
const withImageSize = async (file: FileInfo): Promise<FileInfo> => {
    if ((file.width && file.height) || !file.localPath || !isImage(file)) {
        return file;
    }

    try {
        const {width, height} = await Image.getSize(pathWithPrefix('file://', file.localPath));
        return {...file, width, height};
    } catch (error) {
        logDebug('could not get the size of the attached image', getFullErrorMessage(error));
        return file;
    }
};

/** The records that show a pending post's files, from their local copies, before the server knows them. */
export const getLocalFiles = (files: FileInfo[], postId: string) => {
    return Promise.all(files.map(async (file) => {
        const sized = file.id ? file : await withImageSize(file);
        return {...sized, id: file.id || getUploadingFileId(file.clientId!), post_id: postId};
    }));
};

const replaceUploadedFiles = async (serverUrl: string, postId: string, uploaded: FileInfo[]) => {
    if (!uploaded.length) {
        return;
    }

    const {database, operator} = DatabaseManager.getServerDatabaseAndOperator(serverUrl);
    const records = await queryFilesForPost(database, postId).fetch();
    const recordsById = new Map(records.map((r) => [r.id, r]));
    const replaced: FileModel[] = [];
    const files = uploaded.map((file) => {
        const record = recordsById.get(getUploadingFileId(file.clientId!));
        if (record) {
            replaced.push(record);
        }

        return {
            ...file,
            post_id: postId,
            width: file.width || record?.width || 0,
            height: file.height || record?.height || 0,
        };
    });

    const models = await operator.handleFiles({files, prepareRecordsOnly: true});
    await operator.batchRecords([...replaced.map((r) => r.prepareDestroyPermanently()), ...models], 'replaceUploadedFiles');
};

/**
 * Waits for the uploads of a pending post and stores the ones that finished under their server ids,
 * so sending the post again only uploads what is missing.
 * @returns the files in the same order, or undefined when any of them could not be uploaded
 */
export const finishPostUploads = async (serverUrl: string, postId: string, files: FileInfo[], uploads: Promise<Array<FileInfo | undefined>>) => {
    const results = await uploads;
    const uploaded = results.filter((file): file is FileInfo => Boolean(file?.id));
    await replaceUploadedFiles(serverUrl, postId, uploaded);
    DraftUploadManager.forgetUploads(uploaded.map((file) => file.clientId!));

    if (uploaded.length !== results.length) {
        return undefined;
    }

    const uploadedByClientId = new Map(uploaded.map((file) => [file.clientId, file]));
    return files.map((file) => (file.id ? file : uploadedByClientId.get(file.clientId)!));
};

/**
 * Uploads again the files a failed post is still missing.
 * @returns false when any of them could not be uploaded
 */
export const retryPostUploads = async (serverUrl: string, postId: string, channelId: string, rootId: string, userId: string, onStarted: () => Promise<void>) => {
    const {database} = DatabaseManager.getServerDatabaseAndOperator(serverUrl);
    const records = await queryFilesForPost(database, postId).fetch();
    const missing = records.filter((r) => isUploadingFileId(r.id)).map((r) => ({
        ...r.toFileInfo(userId),
        id: undefined,
        clientId: getClientIdFromUploadingFileId(r.id),
    }));

    if (!missing.length) {
        return true;
    }

    UploadingPostsStore.add(postId, missing.map((file) => file.clientId));
    try {
        const uploads = DraftUploadManager.uploadDetached(serverUrl, missing, channelId, rootId);
        await onStarted();
        return Boolean(await finishPostUploads(serverUrl, postId, missing, uploads));
    } finally {
        UploadingPostsStore.remove(postId);
    }
};

/** Stops the uploads of a pending post. The post stays as failed, so it can be sent again or deleted. */
export const cancelPostUploads = (postId: string) => {
    UploadingPostsStore.getClientIds(postId).forEach(DraftUploadManager.cancel);
};
