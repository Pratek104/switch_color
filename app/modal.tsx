import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

import { COLORS } from '@/src/constants/game';
import { useGameStore } from '@/src/store/gameStore';

export default function ModalScreen() {
  const router = useRouter();
  const {
    isSoundEnabled,
    toggleSound,
    isVibrationEnabled,
    toggleVibration,
    resetHighScore
  } = useGameStore();

  const handleResetScore = () => {
    Alert.alert(
      "Reset High Score",
      "Are you sure you want to reset your high score? This cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Reset",
          onPress: () => {
            resetHighScore();
            Alert.alert("Success", "High score has been reset.");
          },
          style: 'destructive'
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>SETTINGS</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Audio Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AUDIO</Text>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconContainer, { backgroundColor: 'rgba(0, 170, 255, 0.2)' }]}>
                <Ionicons
                  name={isSoundEnabled ? "volume-high" : "volume-mute"}
                  size={20}
                  color={COLORS.BLUE}
                />
              </View>
              <Text style={styles.rowLabel}>Sound Effects</Text>
            </View>
            <Switch
              value={isSoundEnabled}
              onValueChange={toggleSound}
              trackColor={{ false: '#333', true: COLORS.BLUE }}
              thumbColor={COLORS.WHITE}
            />
          </View>
        </View>

        {/* Haptics Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>GAMEPLAY</Text>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconContainer, { backgroundColor: 'rgba(255, 0, 85, 0.2)' }]}>
                <MaterialCommunityIcons
                  name={isVibrationEnabled ? "vibrate" : "vibrate-off"}
                  size={20}
                  color={COLORS.RED}
                />
              </View>
              <Text style={styles.rowLabel}>Haptic Feedback</Text>
            </View>
            <Switch
              value={isVibrationEnabled}
              onValueChange={toggleVibration}
              trackColor={{ false: '#333', true: COLORS.RED }}
              thumbColor={COLORS.WHITE}
            />
          </View>
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DATA</Text>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleResetScore}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: 'rgba(255, 204, 0, 0.2)' }]}>
              <MaterialCommunityIcons name="delete-restore" size={20} color={COLORS.YELLOW} />
            </View>
            <Text style={styles.actionButtonText}>Reset High Score</Text>
            <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.3)" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { marginTop: 12 }]}
            onPress={() => {
              const { addCurrency } = useGameStore.getState();
              addCurrency(1000);
              Alert.alert("Debug", "Added 1000 Stars!");
            }}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: 'rgba(0, 255, 136, 0.2)' }]}>
              <MaterialCommunityIcons name="currency-usd" size={20} color={COLORS.GREEN} />
            </View>
            <Text style={styles.actionButtonText}>Add 1000 Stars (Debug)</Text>
            <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.3)" />
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.footer}>
          <Text style={styles.versionText}>Version 1.0.0</Text>
          <Text style={styles.copyrightText}>© 2026 Switch Color Studio</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
    position: 'relative',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.WHITE,
    letterSpacing: 2,
  },
  closeButton: {
    position: 'absolute',
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.4)',
    marginBottom: 16,
    letterSpacing: 1.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.WHITE,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    gap: 12,
  },
  actionButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.WHITE,
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
    marginBottom: 40,
    opacity: 0.5,
  },
  versionText: {
    fontSize: 12,
    color: COLORS.WHITE,
    marginBottom: 4,
  },
  copyrightText: {
    fontSize: 10,
    color: COLORS.WHITE,
  },
});
