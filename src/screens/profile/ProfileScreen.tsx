/**
 * Écran Profil (F10), ouvert depuis l'en-tête de la partie privée.
 *
 * L'énoncé rattache le Profil à la structure d'Emna (nom, thème, statistiques,
 * simulation d'erreurs, déconnexion). Cette base affiche l'utilisateur connecté
 * et permet de se déconnecter ; le reste du contenu F10 viendra compléter cet
 * écran sans changer sa place dans la navigation.
 *
 * La déconnexion passe par le store `useAuthStore` (architecture écran ➜ store).
 */
import { Button, Text } from '@/components/atoms';
import { PlaceholderScreen } from '@/components/molecules/PlaceholderScreen';
import { useAuthStore } from '@/store/useAuthStore';

export function ProfileScreen() {
  const user = useAuthStore(state => state.currentUser);
  const signOut = useAuthStore(state => state.signOut);

  return (
    <PlaceholderScreen title="Profil">
      <Text variant="subtitle" center>
        {user?.name ?? 'Utilisateur'}
      </Text>
      <Button label="Se déconnecter" variant="danger" onPress={signOut} />
    </PlaceholderScreen>
  );
}
