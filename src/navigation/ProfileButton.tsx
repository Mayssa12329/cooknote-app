import { useNavigation } from '@react-navigation/native';
import { Pressable } from 'react-native';

import { Icon } from '@/components/atoms/Icon';
import { useTheme } from '@/theme/useTheme';

export function ProfileButton() {
  const navigation = useNavigation();
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Profil"
      hitSlop={10}
      onPress={() => navigation.navigate('Profile')}
    >
      <Icon name="person-circle-outline" size={26} color={colors.text} />
    </Pressable>
  );
}

export const profileHeaderOptions = {
  headerRight: () => <ProfileButton />,
};
