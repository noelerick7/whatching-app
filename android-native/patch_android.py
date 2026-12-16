#!/usr/bin/env python3
"""NEVIATALK 2.3.0 — enjeksyon natif push / apèl an background.

Workflow la jenere android/ fre chak build (cap add android),
kidonk tout personnalizasyon natif yo fèt isit la, apre
`npx cap sync android` :

1. google-services.json : si li nan rasin repo a, kopye l nan
   android/app/ (kote plugin google-services la chèche l).
   Si li pa la, build la kontinye san push (avètisman sèlman).
2. Kopye fichye Java yo (NeviatalkMessagingService,
   NeviatalkChannels) nan pakè app la.
3. AndroidManifest : pèmisyon POST_NOTIFICATIONS,
   USE_FULL_SCREEN_INTENT, WAKE_LOCK ; sèvis FCM nou an ki
   ranplase pa plugin Capacitor a ; deep link neviatalk:// ;
   MainActivity ki parèt sou ekran verouye a
   (showWhenLocked / turnScreenOn) ; chanèl notifikasyon
   pa defo pou FCM.
4. MainActivity : kreye chanèl yo epi anile notifikasyon apèl
   aktif yo lè app la louvri (ekran apèl JS la pran relè a).
"""
import pathlib
import shutil
import sys

ROOT = pathlib.Path.cwd()
ANDROID = ROOT / 'android'
APP = ANDROID / 'app'
MANIFEST = APP / 'src/main/AndroidManifest.xml'
PACKAGE_DIR = APP / 'src/main/java/com/ricks/whatching'
NATIVE_DIR = ROOT / 'android-native'


def fail(message):
    print(f'::error::{message}')
    sys.exit(1)


def main():
    if not MANIFEST.exists():
        fail('AndroidManifest.xml pa jwenn — èske cap add android te pase ?')

    # 1. google-services.json (Firebase) — opsyonèl pou build la
    target = APP / 'google-services.json'
    source = ROOT / 'google-services.json'
    if source.exists() and source.stat().st_size > 0:
        shutil.copyfile(source, target)
        print('google-services.json kopye soti nan rasin repo a -> android/app/')
    elif target.exists() and target.stat().st_size > 0:
        print('google-services.json deja nan android/app/')
    else:
        print('::warning::google-services.json pa la : APK a ap bati san '
              'notifikasyon push. Mete fichye Firebase la nan rasin repo a '
              '(google-services.json) epi relanse build la.')

    # 2. Fichye Java natif yo
    PACKAGE_DIR.mkdir(parents=True, exist_ok=True)
    for name in ('NeviatalkMessagingService.java', 'NeviatalkChannels.java'):
        src = NATIVE_DIR / name
        if not src.exists():
            fail(f'{name} pa jwenn nan android-native/')
        shutil.copyfile(src, PACKAGE_DIR / name)
        print(f'{name} kopye nan {PACKAGE_DIR}')

    # 3. AndroidManifest
    s = MANIFEST.read_text()
    if 'xmlns:tools=' not in s:
        s = s.replace('<manifest ',
                      '<manifest xmlns:tools="http://schemas.android.com/tools" ',
                      1)
    perms = [
        'android.permission.POST_NOTIFICATIONS',
        'android.permission.USE_FULL_SCREEN_INTENT',
        'android.permission.WAKE_LOCK',
    ]
    add = ''.join(f'    <uses-permission android:name="{p}" />\n'
                  for p in perms if p not in s)
    if add:
        assert '</manifest>' in s
        s = s.replace('</manifest>', add + '</manifest>', 1)

    # MainActivity : parèt sou ekran verouye a + deep link neviatalk://
    if 'android:showWhenLocked' not in s:
        s = s.replace('android:name=".MainActivity"',
                      'android:name=".MainActivity"\n'
                      '            android:showWhenLocked="true"\n'
                      '            android:turnScreenOn="true"', 1)
    if 'android:scheme="neviatalk"' not in s:
        deep_link = (
            '            <intent-filter>\n'
            '                <action android:name="android.intent.action.VIEW" />\n'
            '                <category android:name="android.intent.category.DEFAULT" />\n'
            '                <category android:name="android.intent.category.BROWSABLE" />\n'
            '                <data android:scheme="neviatalk" />\n'
            '            </intent-filter>\n')
        assert '</activity>' in s
        s = s.replace('</activity>', deep_link + '        </activity>', 1)

    # Sèvis FCM nou an + retire pa plugin an + chanèl pa defo
    if 'NeviatalkMessagingService' not in s:
        service = (
            '        <service\n'
            '            android:name=".NeviatalkMessagingService"\n'
            '            android:exported="false">\n'
            '            <intent-filter>\n'
            '                <action android:name="com.google.firebase.MESSAGING_EVENT" />\n'
            '            </intent-filter>\n'
            '        </service>\n'
            '        <service\n'
            '            android:name="com.capacitorjs.plugins.pushnotifications.MessagingService"\n'
            '            tools:node="remove" />\n'
            '        <meta-data\n'
            '            android:name="com.google.firebase.messaging.default_notification_channel_id"\n'
            '            android:value="neviatalk_messages" />\n')
        assert '</application>' in s
        s = s.replace('</application>', service + '    </application>', 1)
    MANIFEST.write_text(s)
    print('AndroidManifest.xml patche :')
    print(s)

    # 4. MainActivity : chanèl + anile notifikasyon apèl yo
    main_activity = PACKAGE_DIR / 'MainActivity.java'
    if not main_activity.exists():
        fail('MainActivity.java pa jwenn')
    java = main_activity.read_text()
    if 'NeviatalkChannels' not in java:
        if 'import android.os.Bundle;' not in java:
            java = java.replace('import com.getcapacitor.BridgeActivity;',
                                'import android.content.Intent;\n'
                                'import android.os.Bundle;\n\n'
                                'import com.getcapacitor.BridgeActivity;', 1)
        assert 'public class MainActivity extends BridgeActivity {' in java
        java = java.replace(
            'public class MainActivity extends BridgeActivity {',
            'public class MainActivity extends BridgeActivity {\n'
            '    @Override\n'
            '    protected void onCreate(Bundle savedInstanceState) {\n'
            '        super.onCreate(savedInstanceState);\n'
            '        NeviatalkChannels.create(this);\n'
            '        NeviatalkChannels.cancelActiveCallNotifications(this);\n'
            '    }\n'
            '\n'
            '    @Override\n'
            '    protected void onNewIntent(Intent intent) {\n'
            '        super.onNewIntent(intent);\n'
            '        NeviatalkChannels.cancelActiveCallNotifications(this);\n'
            '    }\n', 1)
        main_activity.write_text(java)
    print('MainActivity.java patche :')
    print(main_activity.read_text())


if __name__ == '__main__':
    main()
