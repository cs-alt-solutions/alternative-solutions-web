/* src/components/dashboard/storefronts/editor/vault/useVaultActions.ts */
'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/utils/supabase';
import { VAULT_COPY } from '@/config/dashboard/vault';
import {
  MAX_UPLOAD_BYTES,
  optimizeImageForUpload,
  validateUploadFile,
} from '@/utils/optimizeImageUpload';

export interface SaveBeforeAfterPayload {
  targetId: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  beforeLabel: string;
  afterLabel: string;
  isSpotlight: boolean;
}

interface UseVaultActionsParams {
  storeId: string;
  formData: any;
  setFormData: any;
  onReload?: () => void;
}

function isStandaloneFolder(folderName?: string): boolean {
  return (folderName || '').trim() === VAULT_COPY.FOLDER_VIEW.STANDALONE_FOLDER_LABEL;
}

function matchesFolder(itemCategory: string | undefined, folderName: string): boolean {
  if (isStandaloneFolder(folderName)) {
    return !itemCategory || itemCategory.trim() === '';
  }
  return (itemCategory || '').trim().toLowerCase() === folderName.trim().toLowerCase();
}

function enforceSingleSpotlightPerService(items: any[], winnerId: string, serviceCategory?: string): any[] {
  const targetCat = (serviceCategory || '').trim().toLowerCase();
  return items.map((item) => {
    if (item.id === winnerId) return item;
    const itemCat = (item.category || '').trim().toLowerCase();
    if (itemCat === targetCat && item.isSpotlight) {
      return { ...item, isSpotlight: false };
    }
    return item;
  });
}

export function useVaultActions({ storeId, formData, setFormData, onReload }: UseVaultActionsParams) {
  const [vaultFiles, setVaultFiles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPushing, setIsPushing] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  const bucketName = 'client-assets';
  const galleryItems: any[] = formData.gallery_items || [];
  const capabilities: any[] = formData.capabilities || [];
  const isMenuMode = formData?.content_layout === 'menu';

  const fetchVaultData = useCallback(async () => {
    try {
      const { data, error } = await supabase.storage
        .from(bucketName)
        .list(storeId, { sortBy: { column: 'created_at', order: 'desc' } });
      if (!error && data) {
        setVaultFiles(data.filter((f) => f.id && f.name !== '.emptyFolderPlaceholder'));
      }
    } catch (error) {
      console.error('Vault fetch failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    let active = true;
    supabase.storage
      .from(bucketName)
      .list(storeId, { sortBy: { column: 'created_at', order: 'desc' } })
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data) {
          setVaultFiles(data.filter((f) => f.id && f.name !== '.emptyFolderPlaceholder'));
        }
        setIsLoading(false);
      })
      .catch((error) => {
        console.error('Vault fetch failed:', error);
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [storeId]);

  const syncStoreFields = async (patch: Record<string, any>) => {
    setFormData((prev: any) => ({ ...prev, ...patch }));
    await supabase.from('storefronts').update(patch).eq('id', storeId);
    if (onReload) onReload();
  };

  const setCtaBackdropPhoto = async (imageUrl: string, layout?: string) => {
    const nextSocials: Record<string, any> = {
      ...(formData.social_links || {}),
      cta_image: imageUrl.trim(),
    };
    if (layout) nextSocials.cta_layout = layout;
    await syncStoreFields({ social_links: nextSocials });
  };

  const setCtaBackdropLayout = async (layout: string) => {
    const nextSocials: Record<string, any> = {
      ...(formData.social_links || {}),
      cta_layout: layout,
    };
    await syncStoreFields({ social_links: nextSocials });
  };

  const handleVaultUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    targetFolder?: string,
    targetCollection?: string
  ) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadStatus(
      `${VAULT_COPY.ALERTS.UPLOADING_PREFIX} ${files.length} ${VAULT_COPY.ALERTS.UPLOADING_SUFFIX}`
    );

    try {
      const newItems = [];
      const standalone = isStandaloneFolder(targetFolder);

      for (let i = 0; i < files.length; i++) {
        const rawFile = files[i];
        const validationErr = validateUploadFile(rawFile, Boolean(targetFolder));
        if (validationErr) throw new Error(validationErr);

        const readyFile = await optimizeImageForUpload(rawFile);
        if (readyFile.size > MAX_UPLOAD_BYTES) {
          throw new Error(VAULT_COPY.ALERTS.FILE_TOO_LARGE);
        }

        const cleanName = readyFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const filePath = `${storeId}/${Date.now()}-${i}-${cleanName}`;
        const { error } = await supabase.storage.from(bucketName).upload(filePath, readyFile, {
          contentType: readyFile.type || undefined,
        });
        if (error) throw error;

        if (targetFolder) {
          const { data } = supabase.storage.from(bucketName).getPublicUrl(filePath);
          newItems.push({
            id: `img-${Date.now()}-${i}`,
            imageUrl: data.publicUrl,
            title: '',
            description: '',
            category: standalone ? '' : targetFolder,
            collection: standalone ? '' : targetCollection?.trim() || '',
            isVisible: true,
          });
        }
      }

      if (targetFolder && newItems.length > 0) {
        await syncStoreFields({ gallery_items: [...galleryItems, ...newItems] });
      }

      setUploadStatus(VAULT_COPY.ALERTS.UPLOAD_COMPLETE);
      await fetchVaultData();
    } catch (err) {
      const msg = err instanceof Error && err.message ? err.message : VAULT_COPY.ALERTS.UPLOAD_ERROR;
      setUploadStatus(msg);
    } finally {
      event.target.value = '';
      setIsUploading(false);
      setTimeout(() => setUploadStatus(null), 3500);
    }
  };

  const uploadBeforeAsset = async (rawFile: File): Promise<{ url?: string; error?: string }> => {
    const validationErr = validateUploadFile(rawFile, true);
    if (validationErr) return { error: validationErr };

    try {
      const readyFile = await optimizeImageForUpload(rawFile);
      if (readyFile.size > MAX_UPLOAD_BYTES) {
        return { error: VAULT_COPY.ALERTS.FILE_TOO_LARGE };
      }

      const cleanName = readyFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const filePath = `${storeId}/before-${Date.now()}-${cleanName}`;
      const { error } = await supabase.storage.from(bucketName).upload(filePath, readyFile, {
        contentType: readyFile.type || undefined,
      });
      if (error) throw error;

      const { data } = supabase.storage.from(bucketName).getPublicUrl(filePath);
      await fetchVaultData();
      return { url: data.publicUrl };
    } catch {
      return { error: VAULT_COPY.ALERTS.UPLOAD_ERROR };
    }
  };

  const saveBeforeAfterPair = async ({
    targetId,
    beforeImageUrl,
    afterImageUrl,
    beforeLabel,
    afterLabel,
    isSpotlight,
  }: SaveBeforeAfterPayload) => {
    const targetItem = galleryItems.find((item) => item.id === targetId);
    if (!targetItem) return;

    const cleanBefore = beforeImageUrl.trim();
    const cleanAfter = afterImageUrl.trim();

    if (!cleanBefore || !cleanAfter) {
      await syncStoreFields({
        gallery_items: galleryItems.map((item) =>
          item.id === targetId
            ? { ...item, beforeImageUrl: '', beforeLabel: '', afterLabel: '', isSpotlight: false }
            : item
        ),
      });
      return;
    }

    let winnerId = targetId;
    let winnerCategory = targetItem.category;
    let updated: any[];

    if (cleanAfter === targetItem.imageUrl?.trim()) {
      updated = galleryItems.map((item) =>
        item.id === targetId
          ? {
              ...item,
              beforeImageUrl: cleanBefore,
              beforeLabel,
              afterLabel,
              isSpotlight,
            }
          : item
      );
    } else {
      const existingAfterCard = galleryItems.find(
        (item) => item.id !== targetId && item.imageUrl?.trim() === cleanAfter
      );

      if (existingAfterCard) {
        winnerId = existingAfterCard.id;
        winnerCategory = existingAfterCard.category || targetItem.category;
        updated = galleryItems.map((item) => {
          if (item.id === existingAfterCard.id) {
            return {
              ...item,
              beforeImageUrl: cleanBefore,
              beforeLabel,
              afterLabel,
              isSpotlight,
              title: item.title?.trim() ? item.title : targetItem.title || '',
              description: item.description?.trim() ? item.description : targetItem.description || '',
            };
          }
          if (item.id === targetId) {
            return {
              ...item,
              beforeImageUrl: '',
              beforeLabel: '',
              afterLabel: '',
              isSpotlight: false,
            };
          }
          return item;
        });
      } else {
        updated = galleryItems.map((item) =>
          item.id === targetId
            ? {
                ...item,
                imageUrl: cleanAfter,
                beforeImageUrl: cleanBefore,
                beforeLabel,
                afterLabel,
                isSpotlight,
              }
            : item
        );
      }
    }

    if (isSpotlight) {
      updated = enforceSingleSpotlightPerService(updated, winnerId, winnerCategory);
    }

    await syncStoreFields({ gallery_items: updated });
  };

  const handleRenameFile = async (oldName: string, nextName: string) => {
    if (!nextName.trim() || nextName === oldName) return;
    const ext = oldName.includes('.') ? `.${oldName.split('.').pop()}` : '';
    const prefix = oldName.match(/^[0-9]+[-_]/)?.[0] || '';
    const cleanNew = nextName.includes('.') ? nextName : `${nextName}${ext}`;
    await supabase.storage
      .from(bucketName)
      .move(`${storeId}/${oldName}`, `${storeId}/${prefix}${cleanNew}`);
    fetchVaultData();
  };

  const handleDeleteBucketFile = async (fileName: string) => {
    if (!window.confirm(VAULT_COPY.ALERTS.CONFIRM_DELETE_FILE)) return;
    await supabase.storage.from(bucketName).remove([`${storeId}/${fileName}`]);
    fetchVaultData();
  };

  const handleAssignToService = async (
    fileName: string,
    publicUrl: string,
    actionValue: string
  ) => {
    if (!actionValue) return;
    setIsPushing(fileName);
    const [actionType, payload] = actionValue.split('|');

    try {
      let updated = [...galleryItems];
      if (actionType === 'CREATE') {
        const base: any = {
          id: `assigned-${Date.now()}`,
          imageUrl: publicUrl,
          title: '',
          description: '',
          category: isStandaloneFolder(payload) ? '' : payload,
          isVisible: true,
        };
        updated.push(isMenuMode ? { ...base, price: '', isRaw: false, addons: [] } : base);
      } else if (actionType === 'ATTACH') {
        updated = updated.map((item) =>
          item.id === payload ? { ...item, imageUrl: publicUrl } : item
        );
      }
      await syncStoreFields({ gallery_items: updated });
    } catch {
      alert(VAULT_COPY.ALERTS.ROUTE_ERROR);
    } finally {
      setIsPushing(null);
    }
  };

  const importLegacyCovers = async (targetCategory?: string) => {
    const importedItems: any[] = [];
    const updatedCaps = capabilities.map((cap, idx) => {
      const title = cap?.title?.trim();
      const legacyUrl = cap?.coverImage?.trim();
      if (!title || !legacyUrl || cap.isAlaCarte) return cap;
      if (targetCategory && title.toLowerCase() !== targetCategory.toLowerCase()) return cap;

      const alreadyInFolder = galleryItems.some(
        (g) =>
          g.imageUrl === legacyUrl && g.category?.trim().toLowerCase() === title.toLowerCase()
      );
      if (!alreadyInFolder) {
        importedItems.push({
          id: `cover-import-${Date.now()}-${idx}`,
          imageUrl: legacyUrl,
          title: '',
          description: '',
          category: title,
          isVisible: true,
        });
      }
      return { ...cap, coverImage: '' };
    });

    await syncStoreFields({
      capabilities: updatedCaps,
      gallery_items: [...importedItems, ...galleryItems],
    });
  };

  const handleCreateFolder = async () => {
    const folderName = window.prompt(VAULT_COPY.ALERTS.PROMPT_NEW_FOLDER);
    if (!folderName?.trim()) return;
    await syncStoreFields({
      gallery_items: [
        ...galleryItems,
        {
          id: `folder-init-${Date.now()}`,
          imageUrl: '',
          title: '',
          description: '',
          category: folderName.trim(),
          isVisible: false,
        },
      ],
    });
  };

  const handleRenameFolder = async (oldName: string) => {
    if (isStandaloneFolder(oldName)) return null;
    const next = window.prompt(VAULT_COPY.ALERTS.PROMPT_RENAME_FOLDER, oldName);
    if (!next?.trim() || next === oldName) return null;
    const trimmed = next.trim();
    const updatedGallery = galleryItems.map((i) =>
      i.category === oldName ? { ...i, category: trimmed } : i
    );
    const updatedCaps = capabilities.map((c) =>
      c.title === oldName ? { ...c, title: trimmed } : c
    );
    const updatedTerms = Array.isArray(formData.operational_terms)
      ? formData.operational_terms.map((t: any) =>
          t.appliesTo === oldName ? { ...t, appliesTo: trimmed } : t
        )
      : formData.operational_terms;
    await syncStoreFields({
      gallery_items: updatedGallery,
      capabilities: updatedCaps,
      operational_terms: updatedTerms,
    });
    return trimmed;
  };

  const handleDeleteFolder = async (folderName: string) => {
    if (isStandaloneFolder(folderName)) return false;
    const msg = `${VAULT_COPY.ALERTS.CONFIRM_DELETE_FOLDER_PREFIX} "${folderName}" ${VAULT_COPY.ALERTS.CONFIRM_DELETE_FOLDER_SUFFIX}`;
    if (!window.confirm(msg)) return false;
    await syncStoreFields({
      gallery_items: galleryItems.filter((item) => item.category !== folderName),
    });
    return true;
  };

  const updateFolderItem = (id: string, field: string, value: string) => {
    setFormData((prev: any) => ({
      ...prev,
      gallery_items: (prev.gallery_items || []).map((item: any) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const patchFolderItem = async (id: string, patch: Record<string, any>) => {
    const targetItem = galleryItems.find((item) => item.id === id);
    let updated = galleryItems.map((item) => {
      if (item.id !== id) return item;
      const nextItem = { ...item, ...patch };
      if (patch.collection !== undefined && !String(patch.collection).trim()) {
        nextItem.isCollectionCover = false;
      }
      if (patch.beforeImageUrl !== undefined && !String(patch.beforeImageUrl).trim()) {
        nextItem.beforeImageUrl = '';
        nextItem.isSpotlight = false;
      }
      return nextItem;
    });

    if (patch.isSpotlight === true) {
      const nextCategory = patch.category !== undefined ? patch.category : targetItem?.category;
      updated = enforceSingleSpotlightPerService(updated, id, nextCategory);
    }

    await syncStoreFields({ gallery_items: updated });
  };

  const setCoverPhoto = async (id: string, folderName: string) => {
    const target = galleryItems.find((item) => item.id === id);
    if (!target) return;
    const withoutTarget = galleryItems.filter((item) => item.id !== id);
    const firstIdx = withoutTarget.findIndex(
      (item) => matchesFolder(item.category, folderName) && item.imageUrl?.trim()
    );
    const insertAt = firstIdx === -1 ? 0 : firstIdx;
    await syncStoreFields({
      gallery_items: [...withoutTarget.slice(0, insertAt), target, ...withoutTarget.slice(insertAt)],
    });
  };

  const setCollectionCover = async (id: string, folderName: string, collectionName: string) => {
    const colKey = collectionName.trim().toLowerCase();
    if (!colKey) return;

    await syncStoreFields({
      gallery_items: galleryItems.map((item) => {
        const sameFolder = matchesFolder(item.category, folderName);
        const sameCol = item.collection?.trim().toLowerCase() === colKey;
        if (!sameFolder || !sameCol) return item;
        return { ...item, isCollectionCover: item.id === id };
      }),
    });
  };

  const reorderFolderItem = async (
    id: string,
    folderName: string,
    direction: 'left' | 'right'
  ) => {
    const folderIndices = galleryItems
      .map((item, idx) => (matchesFolder(item.category, folderName) && item.imageUrl?.trim() ? idx : -1))
      .filter((idx) => idx !== -1);
    const globalIdx = galleryItems.findIndex((item) => item.id === id);
    const pos = folderIndices.indexOf(globalIdx);
    const swapPos = direction === 'left' ? pos - 1 : pos + 1;
    if (pos === -1 || swapPos < 0 || swapPos >= folderIndices.length) return;

    const updated = [...galleryItems];
    [updated[globalIdx], updated[folderIndices[swapPos]]] = [
      updated[folderIndices[swapPos]],
      updated[globalIdx],
    ];
    await syncStoreFields({ gallery_items: updated });
  };

  const removeImageFromFolder = async (id: string) => {
    await syncStoreFields({
      gallery_items: galleryItems.filter((item) => item.id !== id),
    });
  };

  return {
    bucketName,
    vaultFiles,
    isLoading,
    isPushing,
    isUploading,
    uploadStatus,
    handleVaultUpload,
    uploadBeforeAsset,
    saveBeforeAfterPair,
    setCtaBackdropPhoto,
    setCtaBackdropLayout,
    handleRenameFile,
    handleDeleteBucketFile,
    handleAssignToService,
    importLegacyCovers,
    handleCreateFolder,
    handleRenameFolder,
    handleDeleteFolder,
    updateFolderItem,
    patchFolderItem,
    setCoverPhoto,
    setCollectionCover,
    reorderFolderItem,
    removeImageFromFolder,
  };
}