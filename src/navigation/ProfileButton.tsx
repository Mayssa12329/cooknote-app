import { useNavigation } from '@react-navigation/native';
import { Button } from 'react-native';

export function ProfileButton() {
  const navigation = useNavigation();
  return (
    <Button title="Profil" onPress={() => navigation.navigate('Profile')} />
  );
}

export const profileHeaderOptions = {
  headerRight: () => <ProfileButton />,
};
