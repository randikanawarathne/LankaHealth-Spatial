import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { translations } from './src/translations';
import { submitIncidentReport, checkProximityAlerts, INITIAL_ZONES } from './src/services/supabase';
import { queueOfflineReport, getQueuedReports, flushOfflineQueue } from './src/services/offlineCache';

export default function App() {
  const [lang, setLang] = useState('si'); // 'si' or 'en'
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'report' | 'zones' | 'queue'
  
  // GPS State (defaults to Colombo Borella)
  const [coords, setCoords] = useState({ lat: 6.9147, lng: 79.8778 });
  const [isOnline, setIsOnline] = useState(true);
  
  // Incident Form State
  const [reportType, setReportType] = useState('breeding_site');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState(null);

  // Proximity Alerts State
  const [alerts, setAlerts] = useState([]);
  const [queuedCount, setQueuedCount] = useState(0);

  const t = translations[lang];

  // Refresh Queue Count
  const refreshQueue = async () => {
    const list = await getQueuedReports();
    setQueuedCount(list.length);
  };

  useEffect(() => {
    refreshQueue();
  }, []);

  // Proximity Alert Background Thread
  useEffect(() => {
    const runScan = async () => {
      const active = await checkProximityAlerts(coords.lng, coords.lat);
      setAlerts(active);
    };
    runScan();
    const interval = setInterval(runScan, 5000);
    return () => clearInterval(interval);
  }, [coords]);

  // Handle Form Submit
  const handleSendReport = async () => {
    if (!description.trim()) {
      Alert.alert(
        lang === 'en' ? 'Required' : 'අවශ්‍යයි',
        lang === 'en' ? 'Please enter a short description' : 'කරුණාකර කෙටි සටහනක් ඇතුළත් කරන්න'
      );
      return;
    }

    setSubmitting(true);
    setSubmitMessage(null);

    if (!isOnline) {
      // Save locally to offline cache
      await queueOfflineReport({
        lat: coords.lat,
        lng: coords.lng,
        type: reportType,
        description,
      });
      setSubmitting(false);
      setSubmitMessage(t.successOffline);
      setDescription('');
      refreshQueue();
      return;
    }

    // Online submission
    const res = await submitIncidentReport(coords.lat, coords.lng, reportType, description);
    setSubmitting(false);

    if (res.success) {
      setSubmitMessage(t.successOnline);
      setDescription('');
    } else {
      Alert.alert('Error', res.error || 'Failed to submit');
    }
  };

  // Sync Offline Queue
  const handleFlushQueue = async () => {
    if (!isOnline) {
      Alert.alert(
        lang === 'en' ? 'Offline' : 'නොබැඳි තත්ත්වය',
        lang === 'en' ? 'Turn on cellular signal before syncing' : 'සම්බන්ධතාවය සක්‍රීය කරන්න'
      );
      return;
    }
    const count = await flushOfflineQueue();
    Alert.alert(
      lang === 'en' ? 'Sync Complete' : 'දත්ත යැවීම සම්පූර්ණයි',
      lang === 'en' ? `Transmitted ${count} reports` : `වාර්තා ${count}ක් සාර්ථකව යවන ලදී.`
    );
    refreshQueue();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#064e3b" />

      {/* Top App Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerFlag}>🇱🇰</Text>
          <View>
            <Text style={styles.headerTitle}>{t.appTitle}</Text>
            <Text style={styles.headerSubtitle}>{t.tagline}</Text>
          </View>
        </View>

        {/* Language Switcher */}
        <TouchableOpacity 
          style={styles.langBtn} 
          onPress={() => setLang(lang === 'en' ? 'si' : 'en')}
        >
          <Text style={styles.langBtnText}>{lang === 'en' ? 'සිංහල' : 'ENG'}</Text>
        </TouchableOpacity>
      </View>

      {/* Connection & GPS Status Pill */}
      <View style={styles.statusBar}>
        <TouchableOpacity 
          style={[styles.statusPill, isOnline ? styles.onlinePill : styles.offlinePill]}
          onPress={() => setIsOnline(!isOnline)}
        >
          <Text style={styles.statusPillText}>
            {isOnline ? '🟢 4G LTE Online' : '🔴 Offline Mode'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.coordsText}>
          📍 {coords.lat.toFixed(3)}°N, {coords.lng.toFixed(3)}°E
        </Text>
      </View>

      {/* Main Body Content based on Active Tab */}
      <ScrollView contentContainerStyle={styles.content}>
        
        {/* TAB 1: HOME */}
        {activeTab === 'home' && (
          <View style={styles.tabContent}>
            
            {/* Proximity Alert Box */}
            {alerts.length > 0 ? (
              <View style={styles.dangerCard}>
                <Text style={styles.dangerBadge}>🚨 {alerts[0].danger_level.toUpperCase()}</Text>
                <Text style={styles.dangerTitle}>{t.dangerTitle}</Text>
                <Text style={styles.dangerLocation}>{alerts[0].title}</Text>
                <Text style={styles.dangerSubtitle}>{t.dangerSubtitle}</Text>
                <Text style={styles.dangerDist}>
                  {t.distanceToCentroid}: {alerts[0].distance_meters}m
                </Text>
              </View>
            ) : (
              <View style={styles.safeCard}>
                <Text style={styles.safeBadge}>✅ SAFE ZONE</Text>
                <Text style={styles.safeTitle}>{t.safeTitle}</Text>
                <Text style={styles.safeSubtitle}>{t.safeSubtitle}</Text>
              </View>
            )}

            {/* Quick Actions */}
            <TouchableOpacity 
              style={styles.bigActionBtn}
              onPress={() => setActiveTab('report')}
            >
              <Text style={styles.bigActionBtnText}>➕ {t.btnQuickReport}</Text>
            </TouchableOpacity>

            {/* Test Location Jumpers */}
            <View style={styles.testCard}>
              <Text style={styles.testCardTitle}>
                {lang === 'en' ? 'Simulate Location in Sri Lanka:' : 'ස්ථානය පරීක්ෂා කිරීම:'}
              </Text>
              <View style={styles.testButtonsRow}>
                <TouchableOpacity
                  style={[styles.testBtn, styles.testDangerBtn]}
                  onPress={() => setCoords({ lat: 6.9147, lng: 79.8778 })}
                >
                  <Text style={styles.testBtnText}>🔴 Colombo Borella</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.testBtn, styles.testDangerBtn]}
                  onPress={() => setCoords({ lat: 7.2008, lng: 79.8737 })}
                >
                  <Text style={styles.testBtnText}>🔴 Negombo Lagoon</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.testBtn, styles.testSafeBtn]}
                  onPress={() => setCoords({ lat: 6.9497, lng: 80.7891 })}
                >
                  <Text style={styles.testBtnText}>🟢 Nuwara Eliya (Safe)</Text>
                </TouchableOpacity>
              </View>
            </View>

          </View>
        )}

        {/* TAB 2: REPORT */}
        {activeTab === 'report' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionHeading}>{t.reportHeading}</Text>
            <Text style={styles.sectionSubheading}>{t.reportSubheading}</Text>

            {/* Category Selector */}
            <View style={styles.typeRow}>
              <TouchableOpacity
                style={[
                  styles.typeBtn,
                  reportType === 'breeding_site' && styles.typeBtnActiveAmber,
                ]}
                onPress={() => setReportType('breeding_site')}
              >
                <Text style={styles.typeIcon}>💧</Text>
                <Text style={styles.typeTitle}>{t.typeSite}</Text>
                <Text style={styles.typeDesc}>{t.typeSiteDesc}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.typeBtn,
                  reportType === 'suspected_case' && styles.typeBtnActiveRose,
                ]}
                onPress={() => setReportType('suspected_case')}
              >
                <Text style={styles.typeIcon}>🚨</Text>
                <Text style={styles.typeTitle}>{t.typeCase}</Text>
                <Text style={styles.typeDesc}>{t.typeCaseDesc}</Text>
              </TouchableOpacity>
            </View>

            {/* GPS bar */}
            <View style={styles.fieldBox}>
              <Text style={styles.fieldLabel}>{t.gpsTitle}</Text>
              <Text style={styles.fieldValue}>
                {coords.lat.toFixed(4)}°N, {coords.lng.toFixed(4)}°E (Auto Tagged)
              </Text>
            </View>

            {/* Description Notes */}
            <View style={styles.fieldBox}>
              <Text style={styles.fieldLabel}>{t.inputDesc}</Text>
              <TextInput
                style={styles.textArea}
                multiline
                numberOfLines={4}
                placeholder={t.inputDescPlaceholder}
                placeholderTextColor="#94a3b8"
                value={description}
                onChangeText={setDescription}
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSendReport}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitBtnText}>{t.submitBtn}</Text>
              )}
            </TouchableOpacity>

            {submitMessage && (
              <View style={styles.successBanner}>
                <Text style={styles.successText}>✅ {submitMessage}</Text>
              </View>
            )}
          </View>
        )}

        {/* TAB 3: RISK ZONES */}
        {activeTab === 'zones' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionHeading}>{t.zonesHeading}</Text>
            <Text style={styles.sectionSubheading}>{t.zonesSubheading}</Text>

            {INITIAL_ZONES.map((zone) => (
              <View key={zone.id} style={styles.zoneCard}>
                <View style={styles.zoneCardHeader}>
                  <Text style={styles.zoneTitle}>{zone.title}</Text>
                  <Text style={styles.zoneDistrict}>{zone.district}</Text>
                </View>
                <Text style={styles.zoneRadius}>
                  {t.radiusLabel}: {zone.radius_meters}m
                </Text>
                <Text style={styles.zoneCoords}>
                  Centroid: {zone.center_lat}°N, {zone.center_lng}°E
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* TAB 4: OFFLINE QUEUE */}
        {activeTab === 'queue' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionHeading}>{t.offlineHeading}</Text>
            <Text style={styles.sectionSubheading}>{t.offlineSubheading}</Text>

            <View style={styles.queueStatusCard}>
              <Text style={styles.queueStatusNumber}>{queuedCount}</Text>
              <Text style={styles.queueStatusText}>
                {queuedCount === 0 ? t.noQueuedReports : t.stagedCount(queuedCount)}
              </Text>

              {queuedCount > 0 && (
                <TouchableOpacity 
                  style={styles.syncBtn}
                  onPress={handleFlushQueue}
                >
                  <Text style={styles.syncBtnText}>{t.btnSyncNow}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

      </ScrollView>

      {/* Bottom Navigation Bar */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={[styles.navTab, activeTab === 'home' && styles.navTabActive]}
          onPress={() => setActiveTab('home')}
        >
          <Text style={styles.navIcon}>🏠</Text>
          <Text style={[styles.navText, activeTab === 'home' && styles.navTextActive]}>
            {t.tabHome}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navTab, activeTab === 'report' && styles.navTabActive]}
          onPress={() => setActiveTab('report')}
        >
          <Text style={styles.navIcon}>➕</Text>
          <Text style={[styles.navText, activeTab === 'report' && styles.navTextActive]}>
            {t.tabReport}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navTab, activeTab === 'zones' && styles.navTabActive]}
          onPress={() => setActiveTab('zones')}
        >
          <Text style={styles.navIcon}>🛡️</Text>
          <Text style={[styles.navText, activeTab === 'zones' && styles.navTextActive]}>
            {t.tabZones}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navTab, activeTab === 'queue' && styles.navTabActive]}
          onPress={() => setActiveTab('queue')}
        >
          <Text style={styles.navIcon}>📦</Text>
          <Text style={[styles.navText, activeTab === 'queue' && styles.navTextActive]}>
            {t.tabQueue} {queuedCount > 0 ? `(${queuedCount})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#064e3b',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerFlag: {
    fontSize: 26,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#a7f3d0',
    fontSize: 11,
  },
  langBtn: {
    backgroundColor: '#047857',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  langBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 11,
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderColor: '#334155',
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  onlinePill: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  offlinePill: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  statusPillText: {
    color: '#f8fafc',
    fontSize: 11,
    fontWeight: '600',
  },
  coordsText: {
    color: '#94a3b8',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  content: {
    padding: 16,
    paddingBottom: 90,
  },
  tabContent: {
    gap: 14,
  },
  dangerCard: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderColor: '#ef4444',
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 16,
  },
  dangerBadge: {
    color: '#ef4444',
    fontWeight: 'bold',
    fontSize: 11,
    marginBottom: 4,
  },
  dangerTitle: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  dangerLocation: {
    color: '#fca5a5',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  dangerSubtitle: {
    color: '#fecaca',
    fontSize: 12,
    marginTop: 6,
    lineHeight: 18,
  },
  dangerDist: {
    color: '#ffffff',
    fontSize: 12,
    marginTop: 6,
    fontWeight: 'bold',
  },
  safeCard: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: '#10b981',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
  },
  safeBadge: {
    color: '#10b981',
    fontWeight: 'bold',
    fontSize: 11,
    marginBottom: 4,
  },
  safeTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  safeSubtitle: {
    color: '#a7f3d0',
    fontSize: 12,
    marginTop: 4,
  },
  bigActionBtn: {
    backgroundColor: '#059669',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  bigActionBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  testCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 14,
    borderColor: '#334155',
    borderWidth: 1,
  },
  testCardTitle: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  testButtonsRow: {
    flexDirection: 'column',
    gap: 8,
  },
  testBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  testDangerBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  testSafeBtn: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  testBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  sectionHeading: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  sectionSubheading: {
    color: '#94a3b8',
    fontSize: 12,
    marginBottom: 8,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  typeBtn: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  typeBtnActiveAmber: {
    borderColor: '#f59e0b',
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
  },
  typeBtnActiveRose: {
    borderColor: '#f43f5e',
    backgroundColor: 'rgba(244, 63, 94, 0.2)',
  },
  typeIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  typeTitle: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  typeDesc: {
    color: '#94a3b8',
    fontSize: 10,
    marginTop: 2,
  },
  fieldBox: {
    gap: 6,
  },
  fieldLabel: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '600',
  },
  fieldValue: {
    color: '#10b981',
    fontSize: 12,
    fontFamily: 'monospace',
  },
  textArea: {
    backgroundColor: '#1e293b',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    color: '#ffffff',
    fontSize: 13,
    textAlignVertical: 'top',
  },
  submitBtn: {
    backgroundColor: '#059669',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  submitBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  successBanner: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    padding: 12,
    borderRadius: 12,
    borderColor: '#10b981',
    borderWidth: 1,
  },
  successText: {
    color: '#34d399',
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '600',
  },
  zoneCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 14,
    borderColor: '#334155',
    borderWidth: 1,
  },
  zoneCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  zoneTitle: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
    flex: 1,
  },
  zoneDistrict: {
    color: '#94a3b8',
    fontSize: 12,
  },
  zoneRadius: {
    color: '#f59e0b',
    fontSize: 12,
    marginTop: 2,
  },
  zoneCoords: {
    color: '#64748b',
    fontSize: 11,
    fontFamily: 'monospace',
    marginTop: 2,
  },
  queueStatusCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  queueStatusNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#10b981',
  },
  queueStatusText: {
    color: '#cbd5e1',
    fontSize: 13,
    textAlign: 'center',
  },
  syncBtn: {
    backgroundColor: '#059669',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 8,
  },
  syncBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: '#0f172a',
    borderTopWidth: 1,
    borderColor: '#334155',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  navTab: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  navTabActive: {
    borderTopWidth: 2,
    borderColor: '#10b981',
  },
  navIcon: {
    fontSize: 18,
  },
  navText: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 2,
  },
  navTextActive: {
    color: '#10b981',
    fontWeight: 'bold',
  },
});

