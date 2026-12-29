/**
 * Formulaire du carnet (F9) : nouvelle entrée.
 *
 * On choisit une recette (dans une liste ou par scan de QR code), une photo
 * (prise de vue VisionCamera ou galerie), la date, une note de 1 à 5 et un
 * commentaire. La photo est copiée dans le dossier de documents (G5) avant
 * enregistrement.
 */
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
import type { JournalScreenProps } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipeStore } from '@/store/useRecipeStore';
import { CATEGORY_LABELS, type JournalEntryDraft, type Recipe } from '@/types';
import { isValidISODate, todayISO } from '@/utils/date';
import {
  isPermissionError,
  pickPhoto,
  type PhotoResult,
} from '@/utils/photoLibrary';

export function JournalNewScreen({
  navigation,
  route,
}: JournalScreenProps<'JournalNew'>) {
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const catalogue = useRecipeStore(state => state.catalogue);
  const loadCatalogue = useRecipeStore(state => state.loadCatalogue);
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

  useEffect(() => {
    if (catalogue.length === 0) {
      loadCatalogue();
    }
  }, [catalogue.length, loadCatalogue]);

  const availableRecipes = catalogue;

  const scannedRecipeId = route.params?.recipeId;
  useEffect(() => {
    if (scannedRecipeId === undefined || catalogue.length === 0) {
      return;
    }
    const found = getRecipeById(scannedRecipeId);
    if (found === null) {
      setError(`Identifiant inconnu : ${scannedRecipeId}`);
      return;
    }
    setRecipe(found);
    setError(null);
  }, [catalogue.length, getRecipeById, scannedRecipeId]);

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
    Alert.alert('Photo impossible', result.message);
  }, []);

  const filteredRecipes = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (normalized.length === 0) {
      return availableRecipes;
    }
    return availableRecipes.filter(item =>
      item.title.toLowerCase().includes(normalized),
    );
  }, [availableRecipes, query]);

  const handleSubmit = () => {
    if (recipe === null) {
      setError('Choisissez une recette (dans la liste ou par QR code).');
      return;
    }
    if (!isValidISODate(date.trim())) {
      setError('Date invalide. Format attendu : AAAA-MM-JJ.');
      return;
    }
    if (rating < 1 || rating > 5) {
      setError('Donnez une note de 1 à 5 étoiles.');
      return;
    }
    const draft: JournalEntryDraft = {
      recipeId: recipe.id,
      recipeTitle: recipe.title,
      photoUri,
      date: date.trim(),
      rating,
      comment: comment.trim(),
    };
    addEntry(userId, draft);
    navigation.goBack();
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
      <Text variant="caption" muted style={styles.fieldLabel}>
        Recette réalisée
      </Text>
      {recipe !== null ? (
        <View
          style={[
            styles.selectedRecipe,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.md,
            },
          ]}
        >
          <View style={styles.selectedText}>
            <Text variant="subtitle" numberOfLines={1}>
              {recipe.title}
            </Text>
            <Text variant="caption" muted>
              {CATEGORY_LABELS[recipe.category]}
            </Text>
          </View>
          <Pressable onPress={() => setRecipe(null)} hitSlop={8}>
            <Icon name="close-circle" size={20} color={theme.colors.textMuted} />
          </Pressable>
        </View>
      ) : null}

      <View style={styles.rowActions}>
        <View style={styles.flex}>
          <Button
            label="Choisir une recette"
            variant="secondary"
            onPress={() => setPickerVisible(true)}
          />
        </View>
        <View style={styles.flex}>
          <Button
            label="Scanner QR"
            variant="secondary"
            onPress={() => navigation.navigate('Scan')}
          />
        </View>
      </View>

      <Text variant="caption" muted style={styles.fieldLabel}>
        Photo du plat
      </Text>
      {photoUri.length > 0 ? (
        <Image
          source={{ uri: photoUri }}
          style={[styles.preview, { borderRadius: theme.radii.md }]}
        />
      ) : null}
      <View style={styles.rowActions}>
        <View style={styles.flex}>
          <Button
            label="Prendre une photo"
            variant="secondary"
            onPress={() => navigation.navigate('PhotoCapture')}
          />
        </View>
        <View style={styles.flex}>
          <Button
            label="Galerie"
            variant="secondary"
            onPress={async () => handlePhotoResult(await pickPhoto())}
          />
        </View>
      </View>

      <Input
        label="Date (AAAA-MM-JJ)"
        placeholder="2026-12-27"
        value={date}
        onChangeText={text => {
          setDate(text);
          setError(null);
        }}
      />

      <Text variant="caption" muted style={styles.fieldLabel}>
        Note
      </Text>
      <View style={styles.ratingBox}>
        <RatingStars
          rating={rating}
          size={32}
          onChange={value => {
            setRating(value);
            setError(null);
          }}
        />
      </View>

      <Input
        label="Commentaire"
        placeholder="Vos remarques, ajustements, astuces…"
        multiline
        numberOfLines={4}
        inputStyle={styles.commentInput}
        value={comment}
        onChangeText={setComment}
      />

      {error !== null ? (
        <Text variant="caption" color={theme.colors.danger} style={styles.error}>
          {error}
        </Text>
      ) : null}

      <Button label="Enregistrer dans le carnet" onPress={handleSubmit} />

      <Modal
        visible={pickerVisible}
        animationType="slide"
        onRequestClose={() => setPickerVisible(false)}
      >
        <AppLayout
          showHeader
          title="Choisir une recette"
          headerLeft={
            <Pressable onPress={() => setPickerVisible(false)} hitSlop={12}>
              <Icon name="close" size={24} color={theme.colors.text} />
            </Pressable>
          }
        >
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Filtrer les recettes…"
          />
          <FlatList
            data={filteredRecipes}
            keyExtractor={item => item.id}
            style={styles.modalList}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  setRecipe(item);
                  setPickerVisible(false);
                  setError(null);
                }}
                style={[
                  styles.modalRow,
                  { borderBottomColor: theme.colors.border },
                ]}
              >
                <Text variant="body">{item.title}</Text>
                <Text variant="caption" muted>
                  {CATEGORY_LABELS[item.category]} · {item.durationMin} min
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
        </AppLayout>
      </Modal>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  fieldLabel: {
    marginBottom: 8,
  },
  selectedRecipe: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  selectedText: {
    flex: 1,
    gap: 2,
  },
  rowActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  flex: {
    flex: 1,
  },
  preview: {
    width: '100%',
    height: 180,
    marginBottom: 12,
  },
  ratingBox: {
    marginBottom: 16,
  },
  commentInput: {
    height: 96,
    textAlignVertical: 'top',
  },
  error: {
    marginBottom: 12,
  },
  modalList: {
    marginTop: 12,
  },
  modalRow: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 4,
  },
});
