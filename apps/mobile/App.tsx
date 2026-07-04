import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { tokens } from '@matters/ui';
import { t } from '@matters/i18n';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Matters Mobile App</Text>
      <Text style={styles.subtext}>{t('common.loading')}</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: tokens.colors.primary,
    fontSize: tokens.spacing.large,
    fontWeight: 'bold',
  },
  subtext: {
    color: tokens.colors.text,
    fontSize: tokens.spacing.medium,
    marginTop: tokens.spacing.small,
  },
});
