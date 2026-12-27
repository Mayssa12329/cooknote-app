/**
 * Pile de l'onglet Carnet : liste ➜ nouvelle entrée ➜ détail d'une entrée,
 * avec le scan d'un QR code ouvert en modale (E4).
 */
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import {
  JournalDetailScreen,
  JournalFormScreen,
  JournalScreen,
  ScanQRScreen,
} from '@/screens';

import type { JournalStackParamList } from './types';

const Stack = createNativeStackNavigator<JournalStackParamList>();

export function JournalStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Journal" component={JournalScreen} />
      <Stack.Screen name="JournalForm" component={JournalFormScreen} />
      <Stack.Screen name="JournalDetail" component={JournalDetailScreen} />
      <Stack.Screen
        name="ScanQR"
        component={ScanQRScreen}
        options={{ presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}
