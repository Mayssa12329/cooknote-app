import { PlaceholderScreen } from '@/components/molecules/PlaceholderScreen';
import type { JournalScreenProps } from '@/navigation/types';

export function JournalDetailScreen({
  route,
}: JournalScreenProps<'JournalDetail'>) {
  return <PlaceholderScreen title={`Entrée ${route.params.entryId}`} />;
}
