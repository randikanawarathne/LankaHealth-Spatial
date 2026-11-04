export const translations = {
  en: {
    appTitle: 'LankaHealth Citizen',
    tagline: 'Vector Surveillance & Public Alerts',
    
    // Tabs
    tabHome: 'Home',
    tabReport: 'Report',
    tabZones: 'Alerts',
    tabQueue: 'Offline',

    // Home Screen
    safeTitle: 'No Active Dengue Clusters',
    safeSubtitle: 'You are currently in a safe zone (> 1km from hotspots)',
    dangerTitle: 'High-Risk Dengue Hotspot!',
    dangerSubtitle: 'You are within an active containment zone. Use mosquito repellent.',
    distanceToCentroid: 'Distance to zone center',
    gpsTitle: 'Hardware GPS Location',
    gpsAcquiring: 'Acquiring physical GPS...',
    gpsSimulated: 'Simulated Location',
    gpsHardware: 'Physical GPS Active',
    btnQuickReport: 'Report Incident Near Here',

    // Report Screen
    reportHeading: 'Log Vector Incident',
    reportSubheading: 'Single-tap reporting to National Health Operations',
    typeCase: 'Suspected Dengue Case',
    typeCaseDesc: 'Continuous high fever, retro-orbital pain',
    typeSite: 'Mosquito Breeding Site',
    typeSiteDesc: 'Stagnant water in tires, gutters, construction tanks',
    inputDesc: 'Observation Notes',
    inputDescPlaceholder: 'Describe the location, water source, or patient symptoms...',
    submitBtn: 'Transmit Incident (< 30s SLA)',
    submittingBtn: 'Transmitting to PostGIS...',
    successOnline: 'Report transmitted to Ministry of Health in under 3 seconds!',
    successOffline: 'Offline: Report cached locally. Auto-sync will trigger once signal restores.',

    // Zones Screen
    zonesHeading: 'Active Risk Geofences',
    zonesSubheading: 'Live radius coordinates monitored by PostGIS ST_DWithin',
    radiusLabel: 'Boundary Radius',

    // Offline Screen
    offlineHeading: 'Local Staging Memory',
    offlineSubheading: 'Reports stored on-device when cellular connection drops',
    btnSyncNow: 'Sync Queued Reports Now',
    noQueuedReports: 'All reports are synced with the cloud database.',
    stagedCount: (count) => `${count} report(s) waiting for cellular signal`,
  },
  si: {
    appTitle: 'ලංකාහෙල්ත් පුරවැසි සේවය',
    tagline: 'ඩෙංගු මර්දන හා ක්ෂණික අනතුරු ඇඟවීමේ යෙදුම',

    // Tabs
    tabHome: 'මුල් පිටුව',
    tabReport: 'වාර්තා කරන්න',
    tabZones: 'අවදානම් කලාප',
    tabQueue: 'නොබැඳි මතකය',

    // Home Screen
    safeTitle: 'ආරක්ෂිත කලාපයකි',
    safeSubtitle: 'ඔබ සිටින ස්ථානය අවට කිලෝමීටර් 1ක් ඇතුළත ඩෙංගු අවදානමක් නොමැත.',
    dangerTitle: 'අවධානය: ඩෙංගු අධි අවදානම් කලාපයකි!',
    dangerSubtitle: 'ඔබ සිටින්නේ ක්‍රියාකාරී ඩෙංගු කලාපයක් තුළයි. මදුරු දෂ්ටන වලින් ප්‍රවේශම් වන්න.',
    distanceToCentroid: 'කලාප මධ්‍යයට ඇති දුර',
    gpsTitle: 'ස්ථානගත GPS ඛණ්ඩාංක',
    gpsAcquiring: 'GPS ස්ථානය ලබාගනිමින් පවතී...',
    gpsSimulated: 'ආදර්ශන ස්ථානය',
    gpsHardware: 'සත්‍ය GPS සක්‍රීයයි',
    btnQuickReport: 'මෙම ස්ථානයේ සිදුවීමක් වාර්තා කරන්න',

    // Report Screen
    reportHeading: 'ඩෙංගු සිදුවීමක් වාර්තා කරන්න',
    reportSubheading: 'තත්පර කිහිපයකින් මහජන සෞඛ්‍ය පරීක්ෂකවරුන් (PHI) වෙත යොමු කෙරේ',
    typeCase: 'සැකකටයුතු ඩෙංගු රෝගියෙක්',
    typeCaseDesc: 'තද උණ, ඇස් රුදාව, සන්ධි වේදනාව',
    typeSite: 'මදුරුවන් බෝවන ජල ස්ථානයක්',
    typeSiteDesc: 'විවෘත ටයර්, කානු, ජලය රැඳි භාජන හා අපද්‍රව්‍ය',
    inputDesc: 'නිරීක්ෂණ සටහන',
    inputDescPlaceholder: 'ස්ථානය හෝ රෝගියාගේ තත්ත්වය පිළිබඳ කෙටි විස්තරයක් ලියන්න...',
    submitBtn: 'වාර්තාව යවන්න (තත්පර 30 ඇතුළත)',
    submittingBtn: 'යොමු වෙමින් පවතී...',
    successOnline: 'වාර්තාව සාර්ථකව ජාතික සෞඛ්‍ය මැදිරිය වෙත ලැබිණි!',
    successOffline: 'නොබැඳි තත්ත්වය: වාර්තාව දුරකථනයේ සුරැකිණි. සිග්නල් ලැබුණු වහාම යැවෙනු ඇත.',

    // Zones Screen
    zonesHeading: 'ක්‍රියාකාරී අවදානම් කලාප',
    zonesSubheading: 'PostGIS මඟින් නිරීක්ෂණය වන ආරක්ෂිත කලාප වළලු',
    radiusLabel: 'කලාප අරය',

    // Offline Screen
    offlineHeading: 'නොබැඳි මතකය (Offline Queue)',
    offlineSubheading: 'දුරකථන සිග්නල් නොමැති විට වාර්තා සුරැකී පවතින ස්ථානය',
    btnSyncNow: 'දැන්ම දත්ත යාවත්කාලීන කරන්න',
    noQueuedReports: 'සියලුම වාර්තා සාර්ථකව යවා අවසන්.',
    stagedCount: (count) => `වාර්තා ${count}ක් දුරකථනයේ සුරැකිව පවතී`,
  },
};

