import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MOCK_USERS } from '@/constants/mock-users';

type RootTab = 'home' | 'activity' | 'forecast' | 'rewards' | 'profile';
type OverlayScreen = 'nudge' | 'assistant' | 'insights' | 'developer' | null;
type AppStatus = 'Green' | 'Amber' | 'Red';

const theme = {
  bgDeep: '#0A0F0A',
  bgCard: '#111811',
  bgSurface: '#151F15',
  greenPrimary: '#22C55E',
  greenGlow: '#16A34A',
  greenDim: '#14532D',
  amberWarn: '#F59E0B',
  redDanger: '#EF4444',
  textPrimary: '#F0FDF4',
  textSecondary: '#86EFAC',
  textMuted: '#4B7A4B',
  border: 'rgba(34,197,94,0.12)',
};

const onboardingSlides = [
  {
    title: 'CarbonSūchak',
    subtitle: 'Carbonसूचक',
    body: 'Making the invisible visible.',
  },
  {
    title: 'Your Digital Carbon Is Real',
    subtitle: 'Awareness',
    body: 'Streaming, cloud sync, video calls, and gaming silently generate emissions each day.',
  },
  {
    title: Platform.OS === 'android' ? 'Enable Usage Access' : 'Setup Smart Self-Reporting',
    subtitle: Platform.OS === 'android' ? 'Step 3 of 5' : 'Step 3 of 5',
    body:
      Platform.OS === 'android'
        ? 'Turn on Usage Access in system settings to allow live per-app tracking.'
        : 'Configure streaming, gaming, video calls, and cloud habits for high-confidence estimates.',
  },
  {
    title: 'Permission Verified',
    subtitle: 'Tracking Live',
    body: 'Your carbon journey starts now. Real-time estimation and AI nudges are active.',
  },
  {
    title: 'Welcome Home',
    subtitle: 'Dashboard Ready',
    body: 'Daily carbon meter, forecasts, rewards, and your CarbonCoach are all set.',
  },
];

const appRows: { name: string; category: string; co2: number; usage: string; status: AppStatus }[] = [
  { name: 'Instagram', category: 'Social', co2: 82, usage: '2h 14m today', status: 'Amber' },
  { name: 'YouTube', category: 'Streaming', co2: 61, usage: '1h 43m today', status: 'Amber' },
  { name: 'Maps', category: 'Travel', co2: 34, usage: '8km commute', status: 'Green' },
  { name: 'Drive Sync', category: 'Cloud', co2: 29, usage: '38m background', status: 'Red' },
  { name: 'Zoom', category: 'Work', co2: 24, usage: '56m calls', status: 'Green' },
  { name: 'Spotify', category: 'Audio', co2: 17, usage: '1h 12m', status: 'Green' },
];

const weekBars = [180, 220, 260, 190, 300, 340, 312];

function carbonColor(status: AppStatus) {
  if (status === 'Red') return theme.redDanger;
  if (status === 'Amber') return theme.amberWarn;
  return theme.greenPrimary;
}

function cardGlow(intense = false) {
  return {
    borderColor: theme.border,
    shadowColor: intense ? theme.greenPrimary : '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: intense ? 0.25 : 0.12,
    shadowRadius: intense ? 16 : 10,
    elevation: intense ? 7 : 3,
  };
}

export default function CarbonSuchakPrototype() {
  const { width } = useWindowDimensions();
  const frameWidth = Math.min(width - 20, 390);
  const [activeTab, setActiveTab] = useState<RootTab>('home');
  const [overlayScreen, setOverlayScreen] = useState<OverlayScreen>(null);
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [co2Value, setCo2Value] = useState(247);
  const [loadingHome, setLoadingHome] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'All' | AppStatus>('All');
  const [expandedApp, setExpandedApp] = useState<string | null>(null);
  const [quota, setQuota] = useState(500);
  const [sustainabilityMode, setSustainabilityMode] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [typewriterText, setTypewriterText] = useState('');
  const [glitching, setGlitching] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authEmail, setAuthEmail] = useState(MOCK_USERS[0].email);
  const [authPassword, setAuthPassword] = useState(MOCK_USERS[0].password);
  const [authMessage, setAuthMessage] = useState('Use demo credentials below to continue.');
  const [authError, setAuthError] = useState('');
  const [activeUserName, setActiveUserName] = useState('Guest');

  const pulseAnim = useRef(new Animated.Value(0.5)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;
  const pageAnim = useRef(new Animated.Value(1)).current;

  const [chat] = useState([
    'Your gaming contributed 60% yesterday due to brightness and 5G usage.',
    'Switching one 60-minute call to audio-only can save ~11g CO2.',
  ]);

  const screenKey = overlayScreen ?? activeTab;
  const filteredApps = useMemo(() => {
    if (statusFilter === 'All') return appRows;
    return appRows.filter((row) => row.status === statusFilter);
  }, [statusFilter]);

  useEffect(() => {
    const loadingTimer = setTimeout(() => setLoadingHome(false), 900);
    const co2Timer = setInterval(() => {
      setCo2Value((value) => {
        const delta = Math.floor(Math.random() * 4) - 1;
        return Math.max(210, Math.min(280, value + delta));
      });
    }, 3000);

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1100,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.5,
          duration: 1100,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    return () => {
      clearTimeout(loadingTimer);
      clearInterval(co2Timer);
    };
  }, [pulseAnim]);

  useEffect(() => {
    const tabIndex = ['home', 'activity', 'forecast', 'rewards', 'profile'].indexOf(activeTab);
    Animated.spring(tabIndicatorAnim, {
      toValue: tabIndex,
      friction: 9,
      tension: 90,
      useNativeDriver: true,
    }).start();
  }, [activeTab, tabIndicatorAnim]);

  useEffect(() => {
    pageAnim.setValue(0.92);
    Animated.timing(pageAnim, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [screenKey, pageAnim]);

  useEffect(() => {
    const full = chat[0];
    let i = 0;
    setTypewriterText('');
    const timer = setInterval(() => {
      i += 1;
      setTypewriterText(full.slice(0, i));
      if (i >= full.length) clearInterval(timer);
    }, 18);
    return () => clearInterval(timer);
  }, [chat]);

  const progress = Math.round((co2Value / quota) * 100);
  const meterColor = progress < 60 ? theme.greenPrimary : progress < 85 ? theme.amberWarn : theme.redDanger;

  const triggerConfetti = () => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1800);
  };

  const openOverlay = (screen: Exclude<OverlayScreen, null>) => {
    if (screen === 'developer') {
      setGlitching(true);
      setTimeout(() => setGlitching(false), 500);
    }
    setOverlayScreen(screen);
  };

  const closeOverlay = () => setOverlayScreen(null);

  const loginWithEmailPassword = () => {
    const found = MOCK_USERS.find(
      (user) => user.email.toLowerCase() === authEmail.trim().toLowerCase() && user.password === authPassword
    );

    if (!found) {
      setAuthError('Invalid static credentials. Please use one of the demo users.');
      setAuthMessage('Try the demo credentials exactly as shown.');
      return;
    }

    setAuthError('');
    setAuthMessage('Login successful. Welcome to CarbonSūchak.');
    setActiveUserName(found.name);
    setIsAuthenticated(true);
  };

  const loginWithSocial = (provider: string) => {
    setAuthError('');
    setAuthMessage(`${provider} sign-in simulated successfully.`);
    setActiveUserName(MOCK_USERS[0].name);
    setIsAuthenticated(true);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View>
        <Text style={styles.brand}>CarbonSūchak</Text>
        <Text style={styles.brandSub}>Carbonसूचक · {activeUserName}</Text>
      </View>
      <View style={styles.headerRight}>
        <Animated.View style={[styles.liveDot, { transform: [{ scale: pulseAnim }] }]} />
        <Ionicons name="notifications-outline" size={20} color={theme.textSecondary} />
      </View>
    </View>
  );

  const renderOnboarding = () => {
    const slide = onboardingSlides[onboardingStep];
    return (
      <View style={styles.onboardingWrap}>
        <View style={styles.moleculeWrap}>
          {[...Array(7)].map((_, i) => (
            <Animated.View
              key={i}
              style={[
                styles.molecule,
                {
                  left: 30 + i * 42,
                  opacity: pulseAnim,
                  transform: [{ translateY: pulseAnim.interpolate({ inputRange: [0.5, 1], outputRange: [8, -20] }) }],
                },
              ]}
            />
          ))}
        </View>

        <View style={[styles.card, styles.onboardingCard, cardGlow(true)]}>
          <View style={styles.onboardingLeaf}>
            <MaterialCommunityIcons name="leaf-circle" size={56} color={theme.greenPrimary} />
          </View>
          <Text style={styles.onboardTitle}>{slide.title}</Text>
          <Text style={styles.onboardSubtitle}>{slide.subtitle}</Text>
          <Text style={styles.bodyText}>{slide.body}</Text>

          <View style={styles.stepDots}>
            {onboardingSlides.map((_, idx) => (
              <View
                key={idx}
                style={[styles.stepDot, idx === onboardingStep && styles.stepDotActive]}
              />
            ))}
          </View>

          <View style={styles.rowGap}>
            <Pressable
              onPress={() => setOnboardingDone(true)}
              style={({ pressed }) => [styles.ghostBtn, pressed && styles.pressed]}>
              <Text style={styles.ghostBtnText}>Skip</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                if (onboardingStep === onboardingSlides.length - 1) {
                  setOnboardingDone(true);
                } else {
                  setOnboardingStep((value) => value + 1);
                }
              }}
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
              <Text style={styles.primaryBtnText}>Next</Text>
              <Ionicons name="arrow-forward" size={16} color={theme.bgDeep} />
            </Pressable>
          </View>
        </View>
      </View>
    );
  };

  const renderAuth = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.authWrap}>
      <View style={[styles.card, styles.authCard, cardGlow(true)]}>
        <View style={styles.onboardingLeaf}>
          <MaterialCommunityIcons name="leaf-circle" size={56} color={theme.greenPrimary} />
        </View>
        <Text style={styles.onboardTitle}>Sign In</Text>
        <Text style={styles.onboardSubtitle}>Mock authentication · No real database</Text>

        <TextInput
          value={authEmail}
          onChangeText={setAuthEmail}
          placeholder="Email"
          placeholderTextColor={theme.textMuted}
          style={styles.authInput}
          autoCapitalize="none"
        />
        <TextInput
          value={authPassword}
          onChangeText={setAuthPassword}
          placeholder="Password"
          placeholderTextColor={theme.textMuted}
          style={styles.authInput}
          secureTextEntry
        />

        <Pressable onPress={loginWithEmailPassword} style={({ pressed }) => [styles.primaryBtn, styles.authPrimaryBtn, pressed && styles.pressed]}>
          <Text style={styles.primaryBtnText}>Login</Text>
          <Ionicons name="log-in-outline" size={16} color={theme.bgDeep} />
        </Pressable>

        <View style={styles.socialRow}>
          {[
            ['Google', 'logo-google'],
            ['Apple', 'logo-apple'],
            ['GitHub', 'logo-github'],
          ].map(([provider, icon]) => (
            <Pressable
              key={provider}
              onPress={() => loginWithSocial(provider)}
              style={({ pressed }) => [styles.socialBtn, pressed && styles.pressed]}>
              <Ionicons name={icon as never} size={16} color={theme.textPrimary} />
              <Text style={styles.filterText}>{provider}</Text>
            </Pressable>
          ))}
        </View>

        {authError ? <Text style={styles.authError}>{authError}</Text> : <Text style={styles.authMessage}>{authMessage}</Text>}

        <View style={[styles.card, styles.demoUsersCard]}>
          <Text style={styles.sectionCaption}>Demo Users</Text>
          {MOCK_USERS.map((user) => (
            <Pressable
              key={user.id}
              onPress={() => {
                setAuthEmail(user.email);
                setAuthPassword(user.password);
                setAuthError('');
                setAuthMessage(`Selected ${user.name}. Tap Login to continue.`);
              }}
              style={styles.demoUserRow}>
              <Text style={styles.feedPrimary}>{user.name}</Text>
              <Text style={styles.helperText}>{user.email} / {user.password}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderHome = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.card, styles.heroCard, cardGlow(true)]}>
        <View style={[styles.meterRing, { borderColor: meterColor }]}>
          <View style={styles.meterCore}>
            <Text style={styles.meterValue}>{co2Value}g</Text>
            <Text style={styles.meterLabel}>CO2 today</Text>
          </View>
        </View>
        <Text style={styles.monoLine}>of your {quota}g daily quota</Text>

        <View style={styles.quotaTrack}>
          <View style={[styles.quotaSegment, { backgroundColor: '#166534' }]} />
          <View style={[styles.quotaSegment, { backgroundColor: '#92400E' }]} />
          <View style={[styles.quotaSegment, { backgroundColor: '#7F1D1D' }]} />
          <View style={[styles.quotaMarker, { left: `${Math.min(progress, 100)}%` }]} />
        </View>
        <Text style={styles.helperText}>0g · 250g Warning · 400g Alert · 500g Limit</Text>
      </View>

      <Text style={styles.sectionTitle}>Category Breakdown</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hRow}>
        {[
          ['Streaming', '82g', 'tv-outline'],
          ['Gaming', '57g', 'game-controller-outline'],
          ['Travel', '34g', 'car-outline'],
          ['Cloud', '29g', 'cloud-outline'],
        ].map(([title, value, icon]) => (
          <Pressable key={title} style={[styles.card, styles.miniCard]} onPress={() => setActiveTab('activity')}>
            <Ionicons name={icon as never} size={18} color={theme.textSecondary} />
            <Text style={styles.miniTitle}>{title}</Text>
            <Text style={styles.miniValue}>{value}</Text>
            <View style={styles.sparkline}>
              {[16, 10, 12, 6, 13, 8, 14].map((h, index) => (
                <View key={index} style={[styles.sparkBar, { height: h }]} />
              ))}
            </View>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.sectionTitle}>Live Activity Feed</Text>
      <View style={[styles.card, styles.feedCard]}>
        {[
          ['Instagram', '2 min', '1.2g CO2', 'Amber'],
          ['Drive Sync', '4 min', '2.3g CO2', 'Red'],
          ['YouTube', '8 min', '4.4g CO2', 'Amber'],
        ].map((item) => (
          <View key={item[0]} style={[styles.feedItem, { borderLeftColor: carbonColor(item[3] as AppStatus) }]}>
            <Text style={styles.feedPrimary}>{item[0]}</Text>
            <Text style={styles.feedSecondary}>{item[1]} · {item[2]} · {item[3]}</Text>
          </View>
        ))}
      </View>

      <Pressable style={[styles.card, styles.insightCard]} onPress={() => openOverlay('assistant')}>
        <Text style={styles.sectionCaption}>AI Insight</Text>
        <Text style={styles.bodyText}>
          You are likely to exceed Tuesday quota by 15% due to video calls. Suggestion: audio-only for
          one low-priority meeting.
        </Text>
        <Text style={styles.linkText}>Ask Coach</Text>
      </Pressable>

      <View style={styles.quickActions}>
        {[
          ['Set Quota', 'speedometer-outline', () => openOverlay('nudge')],
          ['Sustainability', 'shield-checkmark-outline', () => openOverlay('nudge')],
          ['Insights', 'stats-chart-outline', () => openOverlay('insights')],
          ['Ask AI', 'chatbubble-ellipses-outline', () => openOverlay('assistant')],
        ].map(([label, icon, action]) => (
          <Pressable key={label} onPress={action as () => void} style={({ pressed }) => [styles.quickBtn, pressed && styles.pressed]}>
            <Ionicons name={icon as never} size={18} color={theme.textPrimary} />
            <Text style={styles.quickBtnText}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {loadingHome && (
        <View style={styles.skeletonWrap}>
          <View style={styles.skeletonLine} />
          <View style={styles.skeletonLine} />
          <View style={[styles.skeletonLine, { width: '70%' }]} />
        </View>
      )}
    </ScrollView>
  );

  const renderActivity = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.card, styles.pillStrip]}>
        <Text style={styles.pill}>Total Apps: 24</Text>
        <Text style={styles.pill}>Green: 12</Text>
        <Text style={styles.pill}>Amber: 8</Text>
        <Text style={styles.pill}>Red: 4</Text>
      </View>

      <View style={styles.filterRow}>
        {['All', 'Green', 'Amber', 'Red'].map((label) => (
          <Pressable
            key={label}
            onPress={() => setStatusFilter(label as 'All' | AppStatus)}
            style={[styles.filterChip, statusFilter === label && styles.filterChipActive]}>
            <Text style={styles.filterText}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={[styles.card, styles.alertBanner]}>
        <Text style={styles.alertText}>Carbon Emergency: Background sync detected - 2.3g spike</Text>
      </View>

      {filteredApps.map((row) => (
        <Pressable
          key={row.name}
          style={[styles.card, styles.appRow]}
          onPress={() => setExpandedApp((value) => (value === row.name ? null : row.name))}>
          <View style={styles.appTop}>
            <View style={[styles.appIcon, { backgroundColor: `${carbonColor(row.status)}22` }]}>
              <Text style={styles.appIconText}>{row.name[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.appName}>{row.name}</Text>
              <Text style={styles.appUsage}>{row.category} · {row.usage}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: `${carbonColor(row.status)}22` }]}>
              <Text style={[styles.statusBadgeText, { color: carbonColor(row.status) }]}>{row.status}</Text>
            </View>
          </View>

          <View style={styles.co2BarTrack}>
            <View
              style={[
                styles.co2BarFill,
                {
                  width: `${Math.min(100, (row.co2 / 90) * 100)}%`,
                  backgroundColor: carbonColor(row.status),
                },
              ]}
            />
          </View>
          <Text style={styles.monoLine}>{row.co2}g CO2</Text>

          {expandedApp === row.name && (
            <View style={styles.expandPanel}>
              <Text style={styles.bodyText}>AI Verdict: Utility-to-energy ratio is moderate.</Text>
              <Text style={styles.helperText}>Suggestion: Limit session to 15m for ~8g CO2 savings.</Text>
            </View>
          )}
        </Pressable>
      ))}
    </ScrollView>
  );

  const renderForecast = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.card, styles.forecastHero]}>
        <Text style={styles.sectionCaption}>Tomorrow Forecast</Text>
        <Text style={styles.forecastValue}>312g CO2</Text>
        <Text style={styles.helperText}>62% of quota · 87% confidence</Text>
        <View style={styles.waveWrap}>
          {[22, 35, 14, 28, 40, 26, 32, 18, 14].map((h, idx) => (
            <View key={idx} style={[styles.waveBar, { height: h + 12 }]} />
          ))}
        </View>
      </View>

      <Text style={styles.sectionTitle}>7-Day Forecast</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hRow}>
        {weekBars.map((value, idx) => (
          <View key={idx} style={[styles.card, styles.dayCard, idx === 6 && styles.dayCardActive]}>
            <Text style={styles.dayLabel}>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][idx]}</Text>
            <Text style={styles.dayValue}>{value}g</Text>
            <View style={styles.dayMiniTrack}>
              <View style={[styles.dayMiniFill, { height: `${Math.min(100, (value / 360) * 100)}%` }]} />
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.card, styles.warningCard]}>
        <Text style={styles.alertText}>Tuesday likely overage: scheduled calls may push +15%</Text>
      </View>

      <View style={[styles.card, styles.patternCard]}>
        <Text style={styles.sectionCaption}>Pattern Insight</Text>
        <Text style={styles.bodyText}>You stream 3x more on weekends and gaming spikes after 10 PM.</Text>
      </View>
    </ScrollView>
  );

  const renderRewards = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.card, styles.pointsHero, cardGlow(true)]}>
        <Text style={styles.sectionCaption}>Carbon Points</Text>
        <Text style={styles.pointsValue}>1,840 pts</Text>
        <Text style={styles.helperText}>Tier: Sprout · Rank #7 of 342</Text>
        <View style={styles.streakBadge}>
          <Text style={styles.streakText}>12 day streak</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Leaderboard</Text>
      <View style={[styles.card, styles.feedCard]}>
        {['Aanya', 'Rohan', 'Mira', 'Dev', 'You'].map((name, idx) => (
          <View key={name} style={[styles.leaderRow, name === 'You' && styles.leaderYou]}>
            <Text style={styles.feedPrimary}>#{idx + 1} {name}</Text>
            <Text style={styles.feedSecondary}>{idx === 4 ? '▲3' : `${2400 - idx * 110} pts`}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Voucher Marketplace</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hRow}>
        {['Bike Store 20%', 'Eco Cloud 15%', 'Transit Pass 10%'].map((voucher) => (
          <Pressable
            key={voucher}
            onPress={triggerConfetti}
            style={({ pressed }) => [styles.card, styles.voucherCard, pressed && styles.pressed]}>
            <Text style={styles.feedPrimary}>{voucher}</Text>
            <Text style={styles.helperText}>Redeem for 300 pts</Text>
          </Pressable>
        ))}
      </ScrollView>
    </ScrollView>
  );

  const renderSettings = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      {[
        'Profile',
        'Notifications',
        'Quota Settings',
        'Privacy & Data',
        'Integrations',
        'Sustainability Goals',
        'Theme',
        'About',
      ].map((section) => (
        <View key={section} style={[styles.card, styles.settingRow]}>
          <Text style={styles.feedPrimary}>{section}</Text>
          <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
        </View>
      ))}

      <Pressable style={[styles.card, styles.settingRow]} onPress={() => openOverlay('developer')}>
        <Text style={styles.feedPrimary}>Developer Mode</Text>
        <Ionicons name="code-slash-outline" size={18} color={theme.textSecondary} />
      </Pressable>
    </ScrollView>
  );

  const renderNudge = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.card, styles.forecastHero]}>
        <Text style={styles.sectionCaption}>Quota Dial</Text>
        <Text style={styles.pointsValue}>{quota}g/day</Text>
        <View style={styles.quotaActions}>
          {[300, 500, 750].map((preset) => (
            <Pressable
              key={preset}
              onPress={() => setQuota(preset)}
              style={[styles.presetBtn, quota === preset && styles.presetBtnActive]}>
              <Text style={styles.filterText}>{preset}g</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={[styles.card, styles.feedCard]}>
        <Text style={styles.sectionCaption}>Progressive Enforcement</Text>
        {['Normal', '80% Nudge', '90% Soft Restriction', '100% Hard Lock'].map((step, idx) => (
          <View key={step} style={styles.timelineRow}>
            <View style={[styles.timelineDot, idx === 1 && { backgroundColor: theme.greenPrimary }]} />
            <Text style={styles.bodyText}>{step}</Text>
          </View>
        ))}
      </View>

      <Pressable style={[styles.card, styles.settingRow]} onPress={() => setSustainabilityMode((v) => !v)}>
        <Text style={styles.feedPrimary}>Sustainability Mode: {sustainabilityMode ? 'ON' : 'OFF'}</Text>
        <Ionicons
          name={sustainabilityMode ? 'shield-checkmark' : 'shield-outline'}
          size={18}
          color={sustainabilityMode ? theme.greenPrimary : theme.textMuted}
        />
      </Pressable>
    </ScrollView>
  );

  const renderAssistant = () => (
    <View style={styles.chatWrap}>
      <View style={[styles.card, styles.chatHeader]}>
        <MaterialCommunityIcons name="leaf" size={20} color={theme.greenPrimary} />
        <View style={{ flex: 1 }}>
          <Text style={styles.feedPrimary}>CarbonCoach</Text>
          <Text style={styles.helperText}>Thinking...</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.chatScroll}>
        <View style={styles.aiBubble}>
          <Text style={styles.bodyText}>{typewriterText}</Text>
        </View>
        <View style={styles.userBubble}>
          <Text style={styles.bodyText}>Why was yesterday high?</Text>
        </View>
        <View style={styles.aiBubble}>
          <Text style={styles.bodyText}>{chat[1]}</Text>
        </View>
      </ScrollView>

      <View style={styles.suggestRow}>
        {['Weekly summary', 'Eco file transfer', 'Top carbon app'].map((prompt) => (
          <Pressable key={prompt} onPress={() => setChatInput(prompt)} style={styles.suggestChip}>
            <Text style={styles.helperText}>{prompt}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.chatInputRow}>
        <TextInput
          value={chatInput}
          onChangeText={setChatInput}
          placeholder="Ask CarbonCoach..."
          placeholderTextColor={theme.textMuted}
          style={styles.chatInput}
        />
        <Pressable style={styles.chatSend}>
          <Ionicons name="send" size={16} color={theme.bgDeep} />
        </Pressable>
      </View>
    </View>
  );

  const renderInsights = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.card, styles.forecastHero]}>
        <Text style={styles.sectionCaption}>Weekly Summary</Text>
        <Text style={styles.forecastValue}>1.82kg CO2</Text>
        <Text style={styles.helperText}>8% lower than last week</Text>
        <View style={styles.waveWrap}>
          {[24, 12, 34, 16, 28, 20, 30].map((h, idx) => (
            <View key={idx} style={[styles.waveBar, { height: h + 10 }]} />
          ))}
        </View>
      </View>

      <View style={[styles.card, styles.warningCard]}>
        <Text style={styles.alertText}>Anomaly: Thursday background upload caused emission spike</Text>
      </View>

      <View style={[styles.card, styles.patternCard]}>
        <Text style={styles.sectionCaption}>Breakdown</Text>
        <Text style={styles.bodyText}>Top app: Instagram - 82g CO2 (Amber)</Text>
        <Text style={styles.stylesbodyTiny}>Travel today: 34g CO2 (car, 8km)</Text>
      </View>
    </ScrollView>
  );

  const renderDeveloper = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.card, styles.devCard]}>
        <Text style={styles.devTitle}>Developer Mode</Text>
        <Text style={styles.helperText}>Paste code and analyze runtime energy impact.</Text>
        <View style={styles.codeEditor}>
          <Text style={styles.codeLine}>{'function process(data) {\n  return data.map(expensiveCall);\n}'}</Text>
        </View>
        <Pressable style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>Analyze Efficiency</Text>
        </Pressable>
      </View>

      <View style={[styles.card, styles.devTerminal]}>
        <Text style={styles.terminalLine}>&gt; Score: B</Text>
        <Text style={styles.terminalLine}>&gt; Batch DB reads to reduce 0.4g / 1000 requests</Text>
        <Text style={styles.terminalLine}>&gt; Suggestion: switch polling to event-based sync</Text>
      </View>
    </ScrollView>
  );

  const renderCurrent = () => {
    if (!isAuthenticated) return renderAuth();
    if (!onboardingDone) return renderOnboarding();

    if (overlayScreen === 'nudge') return renderNudge();
    if (overlayScreen === 'assistant') return renderAssistant();
    if (overlayScreen === 'insights') return renderInsights();
    if (overlayScreen === 'developer') return renderDeveloper();

    if (activeTab === 'home') return renderHome();
    if (activeTab === 'activity') return renderActivity();
    if (activeTab === 'forecast') return renderForecast();
    if (activeTab === 'rewards') return renderRewards();
    return renderSettings();
  };

  const indicatorWidth = (frameWidth - 32) / 5;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.bgTexture}>
        {[...Array(80)].map((_, idx) => (
          <View key={idx} style={[styles.dot, { left: (idx * 23) % frameWidth, top: (idx * 29) % 760 }]} />
        ))}
      </View>

      <View style={[styles.phoneFrame, { width: frameWidth }]}> 
        {renderHeader()}

        {overlayScreen && (
          <Pressable style={styles.backBtn} onPress={closeOverlay}>
            <Ionicons name="arrow-back" size={16} color={theme.textPrimary} />
            <Text style={styles.filterText}>Back</Text>
          </Pressable>
        )}

        <Animated.View
          style={{
            flex: 1,
            opacity: pageAnim,
            transform: [
              {
                translateY: pageAnim.interpolate({ inputRange: [0.92, 1], outputRange: [14, 0] }),
              },
            ],
          }}>
          {renderCurrent()}
        </Animated.View>

        {isAuthenticated && onboardingDone && !overlayScreen && (
          <View style={[styles.bottomNav, { width: frameWidth - 16 }]}>
            <Animated.View
              style={[
                styles.navIndicator,
                {
                  width: indicatorWidth,
                  transform: [{ translateX: tabIndicatorAnim.interpolate({ inputRange: [0, 4], outputRange: [0, indicatorWidth * 4] }) }],
                },
              ]}
            />
            {[
              ['home', 'home-outline', 'Home'],
              ['activity', 'apps-outline', 'Activity'],
              ['forecast', 'sparkles-outline', 'Forecast'],
              ['rewards', 'leaf-outline', 'Rewards'],
              ['profile', 'settings-outline', 'Profile'],
            ].map(([key, icon, label]) => (
              <Pressable key={key} style={styles.navItem} onPress={() => setActiveTab(key as RootTab)}>
                <Ionicons
                  name={icon as never}
                  size={18}
                  color={activeTab === key ? theme.textPrimary : theme.textMuted}
                />
                <Text style={[styles.navLabel, activeTab === key && styles.navLabelActive]}>{label}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {showConfetti && (
        <View style={styles.confettiWrap} pointerEvents="none">
          {[...Array(20)].map((_, idx) => (
            <View
              key={idx}
              style={[
                styles.confetti,
                {
                  left: `${(idx * 17) % 95}%`,
                  backgroundColor: idx % 2 === 0 ? theme.greenPrimary : theme.amberWarn,
                  top: `${(idx * 11) % 70}%`,
                },
              ]}
            />
          ))}
        </View>
      )}

      {glitching && (
        <View style={styles.glitchOverlay} pointerEvents="none">
          <View style={[styles.glitchBand, { top: 110 }]} />
          <View style={[styles.glitchBand, { top: 240, opacity: 0.6 }]} />
          <View style={[styles.glitchBand, { top: 380, opacity: 0.4 }]} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.bgDeep,
    alignItems: 'center',
  },
  phoneFrame: {
    flex: 1,
    backgroundColor: theme.bgDeep,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 28,
    overflow: 'hidden',
    paddingHorizontal: 8,
  },
  bgTexture: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.26,
  },
  dot: {
    position: 'absolute',
    width: 2,
    height: 2,
    borderRadius: 99,
    backgroundColor: '#1f3c1f',
  },
  header: {
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(17,24,17,0.8)',
  },
  brand: {
    color: theme.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  brandSub: {
    color: theme.textSecondary,
    fontSize: 11,
    letterSpacing: 0.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 9,
    backgroundColor: theme.greenPrimary,
  },
  scrollContent: {
    paddingHorizontal: 8,
    paddingTop: 10,
    paddingBottom: 110,
    gap: 10,
  },
  card: {
    backgroundColor: theme.bgCard,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 16,
    padding: 12,
  },
  authWrap: {
    paddingHorizontal: 10,
    paddingTop: 24,
    paddingBottom: 40,
  },
  authCard: {
    gap: 10,
    alignItems: 'center',
  },
  authInput: {
    width: '100%',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.bgSurface,
    color: theme.textPrimary,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  authPrimaryBtn: {
    width: '100%',
    marginTop: 2,
  },
  socialRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  socialBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    flexDirection: 'row',
  },
  authMessage: {
    color: theme.textSecondary,
    fontSize: 12,
    textAlign: 'center',
  },
  authError: {
    color: '#FEB2B2',
    fontSize: 12,
    textAlign: 'center',
  },
  demoUsersCard: {
    width: '100%',
    gap: 8,
  },
  demoUserRow: {
    borderTopWidth: 1,
    borderTopColor: theme.border,
    paddingTop: 8,
  },
  onboardingWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  onboardingCard: {
    alignItems: 'center',
    paddingVertical: 22,
    gap: 8,
  },
  onboardingLeaf: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(34,197,94,0.1)',
  },
  onboardTitle: {
    color: theme.textPrimary,
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  onboardSubtitle: {
    color: theme.textSecondary,
    fontSize: 13,
    letterSpacing: 0.4,
  },
  bodyText: {
    color: theme.textPrimary,
    fontSize: 13,
    lineHeight: 20,
  },
  rowGap: {
    marginTop: 8,
    flexDirection: 'row',
    gap: 8,
  },
  ghostBtn: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  ghostBtnText: {
    color: theme.textSecondary,
    fontWeight: '600',
  },
  primaryBtn: {
    backgroundColor: theme.greenPrimary,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: theme.bgDeep,
    fontWeight: '700',
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  stepDots: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  stepDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    backgroundColor: '#2a3a2a',
  },
  stepDotActive: {
    width: 21,
    backgroundColor: theme.greenPrimary,
  },
  moleculeWrap: {
    position: 'absolute',
    top: 120,
    left: 0,
    right: 0,
    height: 160,
  },
  molecule: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.greenPrimary,
    backgroundColor: 'rgba(34,197,94,0.2)',
  },
  heroCard: {
    alignItems: 'center',
    gap: 10,
  },
  meterRing: {
    width: 180,
    height: 180,
    borderRadius: 110,
    borderWidth: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meterCore: {
    width: 130,
    height: 130,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.bgSurface,
  },
  meterValue: {
    color: theme.textPrimary,
    fontSize: 32,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  meterLabel: {
    color: theme.textSecondary,
    fontSize: 12,
  },
  monoLine: {
    color: theme.textSecondary,
    fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  quotaTrack: {
    width: '100%',
    height: 18,
    borderRadius: 20,
    flexDirection: 'row',
    overflow: 'hidden',
    position: 'relative',
  },
  quotaSegment: {
    flex: 1,
  },
  quotaMarker: {
    position: 'absolute',
    top: 2,
    marginLeft: -6,
    width: 14,
    height: 14,
    borderRadius: 99,
    backgroundColor: '#9CFFBE',
  },
  helperText: {
    color: theme.textMuted,
    fontSize: 11,
  },
  sectionTitle: {
    color: theme.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 4,
    marginLeft: 2,
  },
  hRow: {
    gap: 8,
    paddingRight: 8,
  },
  miniCard: {
    width: 120,
    gap: 6,
  },
  miniTitle: {
    color: theme.textSecondary,
    fontSize: 12,
  },
  miniValue: {
    color: theme.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  sparkline: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 20,
  },
  sparkBar: {
    flex: 1,
    borderRadius: 8,
    backgroundColor: '#2EA862',
  },
  feedCard: {
    gap: 8,
  },
  feedItem: {
    borderLeftWidth: 3,
    paddingLeft: 8,
  },
  feedPrimary: {
    color: theme.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  feedSecondary: {
    color: theme.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  insightCard: {
    gap: 8,
    borderColor: 'rgba(34,197,94,0.45)',
  },
  sectionCaption: {
    color: theme.textSecondary,
    fontSize: 12,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  linkText: {
    color: theme.greenPrimary,
    fontWeight: '700',
    marginTop: 6,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickBtn: {
    width: '48%',
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  quickBtnText: {
    color: theme.textPrimary,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  skeletonWrap: {
    marginTop: 8,
    gap: 8,
  },
  skeletonLine: {
    height: 11,
    borderRadius: 8,
    backgroundColor: '#1C2A1C',
  },
  pillStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
    backgroundColor: theme.bgSurface,
    color: theme.textSecondary,
    fontSize: 11,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    borderRadius: 99,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  filterChipActive: {
    backgroundColor: `${theme.greenPrimary}22`,
    borderColor: theme.greenPrimary,
  },
  filterText: {
    color: theme.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  alertBanner: {
    borderColor: `${theme.redDanger}66`,
    backgroundColor: `${theme.redDanger}11`,
  },
  alertText: {
    color: '#FEB2B2',
    fontSize: 12,
    fontWeight: '600',
  },
  appRow: {
    gap: 8,
  },
  appTop: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  appIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appIconText: {
    color: theme.textPrimary,
    fontWeight: '700',
  },
  appName: {
    color: theme.textPrimary,
    fontWeight: '600',
    fontSize: 13,
  },
  appUsage: {
    color: theme.textMuted,
    fontSize: 11,
  },
  statusBadge: {
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  co2BarTrack: {
    width: '100%',
    height: 10,
    borderRadius: 10,
    backgroundColor: '#1D2A1D',
    overflow: 'hidden',
  },
  co2BarFill: {
    height: '100%',
    borderRadius: 10,
  },
  expandPanel: {
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    paddingTop: 8,
    gap: 4,
  },
  forecastHero: {
    gap: 7,
  },
  forecastValue: {
    color: theme.textPrimary,
    fontSize: 28,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  waveWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    height: 64,
    marginTop: 4,
  },
  waveBar: {
    flex: 1,
    borderRadius: 8,
    backgroundColor: '#2F8D56',
  },
  dayCard: {
    width: 90,
    alignItems: 'center',
    gap: 6,
  },
  dayCardActive: {
    borderColor: theme.greenPrimary,
    backgroundColor: '#102414',
  },
  dayLabel: {
    color: theme.textSecondary,
    fontSize: 12,
  },
  dayValue: {
    color: theme.textPrimary,
    fontWeight: '700',
  },
  dayMiniTrack: {
    width: 12,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#1C2F1F',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  dayMiniFill: {
    width: '100%',
    backgroundColor: theme.greenPrimary,
  },
  warningCard: {
    borderColor: `${theme.amberWarn}66`,
  },
  patternCard: {
    gap: 6,
  },
  pointsHero: {
    gap: 6,
  },
  pointsValue: {
    color: theme.textPrimary,
    fontSize: 31,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  streakBadge: {
    marginTop: 6,
    alignSelf: 'flex-start',
    borderRadius: 99,
    backgroundColor: `${theme.greenPrimary}22`,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  streakText: {
    color: theme.textSecondary,
    fontWeight: '600',
    fontSize: 11,
  },
  leaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  leaderYou: {
    backgroundColor: '#132315',
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  voucherCard: {
    width: 150,
    gap: 6,
    justifyContent: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatWrap: {
    flex: 1,
    paddingHorizontal: 8,
    paddingBottom: 16,
    gap: 8,
  },
  chatHeader: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  chatScroll: {
    gap: 8,
    paddingBottom: 4,
  },
  aiBubble: {
    backgroundColor: theme.bgCard,
    borderWidth: 1,
    borderColor: theme.border,
    borderLeftWidth: 3,
    borderLeftColor: theme.greenPrimary,
    borderRadius: 14,
    padding: 10,
    alignSelf: 'flex-start',
    maxWidth: '90%',
  },
  userBubble: {
    backgroundColor: theme.greenDim,
    borderRadius: 14,
    padding: 10,
    alignSelf: 'flex-end',
    maxWidth: '84%',
  },
  suggestRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  suggestChip: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chatInputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  chatInput: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.bgCard,
    color: theme.textPrimary,
    paddingHorizontal: 10,
    minHeight: 42,
  },
  chatSend: {
    width: 42,
    height: 42,
    borderRadius: 99,
    backgroundColor: theme.greenPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  devCard: {
    gap: 8,
    borderColor: '#2F8D56',
  },
  devTitle: {
    color: '#A7F3D0',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 18,
    fontWeight: '700',
  },
  codeEditor: {
    minHeight: 112,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#285C3A',
    backgroundColor: '#091209',
    padding: 10,
  },
  codeLine: {
    color: '#7AE7A4',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    lineHeight: 20,
    fontSize: 12,
  },
  devTerminal: {
    backgroundColor: '#060A06',
    borderColor: '#1F4731',
    gap: 6,
  },
  terminalLine: {
    color: '#7AFFA9',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
  },
  quotaActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  presetBtn: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  presetBtnActive: {
    backgroundColor: `${theme.greenPrimary}22`,
    borderColor: theme.greenPrimary,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginTop: 7,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 99,
    backgroundColor: '#2E4930',
  },
  backBtn: {
    alignSelf: 'flex-start',
    marginTop: 6,
    marginLeft: 8,
    marginBottom: 4,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
  },
  bottomNav: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    flexDirection: 'row',
    backgroundColor: '#0F180F',
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 18,
    overflow: 'hidden',
    paddingVertical: 6,
  },
  navIndicator: {
    position: 'absolute',
    left: 0,
    top: 4,
    bottom: 4,
    borderRadius: 14,
    backgroundColor: '#1B3822',
  },
  navItem: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    zIndex: 2,
  },
  navLabel: {
    color: theme.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },
  navLabelActive: {
    color: theme.textPrimary,
  },
  confettiWrap: {
    ...StyleSheet.absoluteFillObject,
  },
  confetti: {
    position: 'absolute',
    width: 8,
    height: 12,
    borderRadius: 2,
    opacity: 0.9,
  },
  glitchOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  glitchBand: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 12,
    backgroundColor: 'rgba(120,255,190,0.26)',
    transform: [{ translateX: 8 }],
  },
  stylesbodyTiny: {
    color: theme.textSecondary,
    fontSize: 12,
  },
});
