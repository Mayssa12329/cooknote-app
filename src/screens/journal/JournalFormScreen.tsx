/**
 * Formulaire du carnet (F9) : nouvelle entrée.
 *
 * On choisit une recette (dans une liste ou par scan de QR code), une photo
 * (caméra ou galerie), la date, une note de 1 à 5 et un commentaire. La photo
 * est copiée dans le dossier de documents (G5) avant enregistrement.
 *
 * L'écran ne touche jamais MMKV : il délègue l'enregistrement à
 * `useJournalStore` et la photo à `utils/photoLibrary`.
 */
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { Button, Icon, Input, Text } from '@/components/atoms';
import { EmptyState, RatingStars, SearchBar } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import type { JournalStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipeStore } from '@/store/useRecipeStore';
import { CATEGORY_LABELS, type JournalEntryDraft, type Recipe } from '@/types';
import { isValidISODate, todayISO } from '@/utils/date';
import {
  isPermissionError,
  pickPhoto,
  takePhoto,
  type PhotoResult,
} from '@/utils/photoLibrary';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalForm'>;

export function JournalFormScreen({ navigation, route }: Props) {
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const catalogue = useRecipeStore(state => state.catalogue);
  const userRecipesByUser = useRecipeStore(state => state.userRecipesByUser);
  const getRecipeById = useRecipeStore(state => state.getRecipeById);
  const addEntry = useJournalStore(state => state.addEntry);

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [photoUri, setPhotoUri] = useState('');
  const [date, setDate] = useState(todayISO());
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [query, setQuery] = useState('');

  const availableRecipes = useMemo(
    () => [...(userRecipesByUser[userId] ?? []), ...catalogue],
    [catalogue, userRecipesByUser, userId],
  );

  // Recette transmise par le scan QR (ou une autre source) : on la valide ici.
  const scannedRecipeId = route.params?.recipeId;
  useEffect(() => {
    if (scannedRecipeId === undefined) {
      return;
    }
    const found = getRecipeById(userId, scannedRecipeId);
    if (found === null) {
      setError(`Identifiant inconnu : ${scannedRecipeId}`);
      return;
    }
    setRecipe(found);
    setError(null);
  }, [getRecipeById, scannedRecipeId, userId]);

  const photoFromParams = route.params?.photoUri;
  useEffect(() => {
    if (photoFromParams !== undefined) {
      setPhotoUri(photoFromParams);
    }
  }, [photoFromParams]);

  const handlePhotoResult = useCallback((result: PhotoResult) => {
    if (result.status === 'success') {
      setPhotoUri(result.uri);
      return;
    }
    if (result.status === 'cancelled') {
      return;
    }
    if (isPermissionError(result)) {
      Alert.alert(
        'Permission refusée',
        'Autorisez l’accès à la caméra et aux photos dans les réglages du téléphone.',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Ouvrir les réglages', onPress: () => Linking.openSettings() },
        ],
      );
      return;
    }
    setError(result.message);
  }, []);

  const onTakePhoto = useCallback(async () => {
    handlePhotoResult(await takePhoto());
  }, [handlePhotoResult]);

  const onPickPhoto = useCallback(async () => {
    handlePhotoResult(await pickPhoto());
  }, [handlePhotoResult]);

  const filteredRecipes = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (normalized.length === 0) {
      return availableRecipes;
    }
    return availableRecipes.filter(item =>
      item.title.toLowerCase().includes(normalized),
    );
  }, [availableRecipes, query]);

  const handleSave = () => {
    if (recipe === null) {
      setError('Choisissez une recette (liste ou scan de QR code).');
      return;
    }
    if (!isValidISODate(date)) {
      setError('Indiquez une date valide au format AAAA-MM-JJ.');
      return;
    }
    if (rating < 1) {
      setError('Donnez une note de 1 à 5 étoiles.');
      return;
    }

    const draft: JournalEntryDraft = {
      recipeId: recipe.id,
      recipeTitle: recipe.title,
      photoUri,
      date,
      rating,
      comment: comment.trim(),
    };
    const entry = addEntry(userId, draft);
    setError(null);
    navigation.replace('JournalDetail', { entryId: entry.id });
  };

  return (
    <AppLayout
      title="Nouvelle entrée"
      scroll
      keyboardAvoiding
      headerLeft={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retour"
          hitSlop={12}
          onPress={navigation.goBack}
        >
          <Icon name="chevron-back" size={24} color={theme.colors.text} />
        </Pressable>
      }
    >
      <Text variant="caption" muted style={styles.label}>
        Recette
      </Text>
      {recipe === null ? (
        <Text variant="body" muted style={styles.placeholder}>
          Aucune recette choisie.
        </Text>
      ) : (
        <View
          style={[
            styles.selectedRecipe,
            {
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radii.sm,
            },
          ]}
        >
          <Icon name="restaurant-outline" size={18} color={theme.colors.primary} />
          <Text variant="body" numberOfLines={1} style={styles.selectedTitle}>
            {recipe.title}
          </Text>
          <Text variant="caption" muted>
            {CATEGORY_LABELS[recipe.category]}
          </Text>
        </View>
      )}
      <View style={styles.recipeActions}>
        <Button
          label="Choisir dans la liste"
          variant="secondary"
          fullWidth={false}
          onPress={() => setPickerVisible(true)}
        />
        <Button
          label="Scanner un QR code"
          variant="secondary"
          fullWidth={false}
          onPress={() => navigation.navigate('ScanQR')}
        />
      </View>

      <Text variant="caption" muted style={styles.label}>
        Photo (caméra ou galerie)
      </Text>
      {photoUri.length > 0 ? (
        <Image
          source={{ uri: photoUri }}
          style={[styles.photo, { borderRadius: theme.radii.md }]}
        />
      ) : (
        <View
          style={[
            styles.photo,
            styles.photoEmpty,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.md,
            },
          ]}
        >
          <Icon name="camera-outline" size={28} color={theme.colors.textMuted} />
        </View>
      )}
      <View style={styles.photoActions}>
        <Button
          label="Prendre une photo"
          variant="secondary"
          fullWidth={false}
          onPress={onTakePhoto}
        />
        <Button
          label="Choisir dans la galerie"
          variant="secondary"
          fullWidth={false}
          onPress={onPickPhoto}
        />
      </View>

      <Input
        label="Date (AAAA-MM-JJ)"
        placeholder="2026-01-31"
        autoCorrect={false}
        value={date}
        onChangeText={setDate}
      />

      <Text variant="caption" muted style={styles.label}>
        Note
      </Text>
      <View style={styles.ratingRow}>
        <RatingStars rating={rating} onChange={setRating} size={32} />
      </View>

      <Input
        label="Commentaire"
        placeholder="Vos remarques sur ce plat…"
        multiline
        value={comment}
        onChangeText={setComment}
        inputStyle={styles.commentInput}
      />

      {error !== null ? (
        <Text variant="caption" color={theme.colors.danger} style={styles.error}>
          {error}
        </Text>
      ) : null}

      <Button label="Enregistrer l’entrée" onPress={handleSave} />

      <Modal
        visible={pickerVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: theme.colors.overlay }]}>
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: theme.colors.background,
                borderTopLeftRadius: theme.radii.lg,
                borderTopRightRadius: theme.radii.lg,
              },
            ]}
          >
            <Text variant="title" style={styles.modalTitle}>
              Choisir une recette
            </Text>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder="Rechercher une recette…"
            />
            <FlatList
              data={filteredRecipes}
              keyExtractor={item => item.id}
              keyboardShouldPersistTaps="handled"
              style={styles.modalList}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setRecipe(item);
                    setError(null);
                    setPickerVisible(false);
                  }}
                  style={({ pressed }) => [
                    styles.modalRow,
                    {
                      borderBottomColor: theme.colors.border,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <Text variant="body" numberOfLines={1} style={styles.selectedTitle}>
                    {item.title}
                  </Text>
                  <Text variant="caption" muted>
                    {CATEGORY_LABELS[item.category]}
                  </Text>
                </Pressable>
              )}
              ListEmptyComponent={
                <EmptyState
                  icon="search-outline"
                  title="Aucune recette"
                  description="Essayez un autre mot-clé."
                />
              }
            />
            <Button
              label="Fermer"
              variant="ghost"
              onPress={() => setPickerVisible(false)}
            />
          </View>
        </View>
      </Modal>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 8,
    marginTop: 12,
  },
  placeholder: {
    fontStyle: 'italic',
    marginBottom: 8,
  },
  selectedRecipe: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  selectedTitle: {
    flex: 1,
  },
  recipeActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  photo: {
    height: 180,
    width: '100%',
  },
  photoEmpty: {
    alignItems: 'center',
    borderWidth: 1,
    justifyContent: 'center',
  },
  photoActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  ratingRow: {
    marginBottom: 8,
  },
  commentInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  error: {
    marginBottom: 12,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    maxHeight: '85%',
    padding: 16,
  },
  modalTitle: {
    marginBottom: 12,
  },
  modalList: {
    marginBottom: 8,
  },
  modalRow: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 14,
  },
});
