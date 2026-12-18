#!/usr/bin/env python3
"""NEVIATALK — enjeksyon natif push / apèl / kontak / ekran (2.9.0).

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
5. Gradle : plugin google-services (classpath nan build.gradle
   rasin nan + apply nan app/build.gradle) epi depandans
   com.google.firebase:firebase-messaging (via firebase-bom)
   nan app la — san sa, Java natif la pa konpile
   (package com.google.firebase.messaging does not exist).
   Plugin Capacitor push-notifications la deklare depandans la
   nan pwòp modil li sèlman (implementation), li pa ekspoze l
   sou classpath konpilasyon app la.
"""
import re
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


# Vèsyon konpatib ak Capacitor 7 / AGP 8.7 / compileSdk 35 / minSdk 23.
GOOGLE_SERVICES_CLASSPATH = "classpath 'com.google.gms:google-services:4.4.2'"
FIREBASE_BOM = "implementation platform('com.google.firebase:firebase-bom:33.7.0')"
FIREBASE_MESSAGING = "implementation 'com.google.firebase:firebase-messaging'"
# 2.10.0 : Google Sign-In (Credential Manager + Google ID).
# 2.11.1 : verouye app la ak figi/anprent (BiometricPrompt).
BIOMETRIC_DEP = "implementation 'androidx.biometric:biometric:1.1.0'"
CREDENTIALS_DEPS = [
    "implementation 'androidx.credentials:credentials:1.3.0'",
    "implementation 'androidx.credentials:credentials-play-services-auth:1.3.0'",
    "implementation 'com.google.android.libraries.identity.googleid:googleid:1.1.1'",
]


def patch_gradle():
    """Plugin google-services + depandans firebase-messaging (idempotent)."""
    root_gradle = ANDROID / 'build.gradle'
    app_gradle = APP / 'build.gradle'
    for path in (root_gradle, app_gradle):
        if not path.exists():
            fail(f'{path} pa jwenn — èske cap add android te pase ?')

    # Rasin : classpath plugin google-services la nan buildscript la.
    s = root_gradle.read_text()
    if 'com.google.gms:google-services' not in s:
        anchor = re.search(r"(classpath\s+'com\.android\.tools\.build:gradle:[^']*'\n)", s)
        if anchor:
            s = (s[:anchor.end()] + '        ' + GOOGLE_SERVICES_CLASSPATH + '\n'
                 + s[anchor.end():])
        else:
            deps = re.search(r'(buildscript\s*\{.*?dependencies\s*\{\n)', s, re.S)
            if not deps:
                fail('buildscript dependencies pa jwenn nan android/build.gradle')
            s = (s[:deps.end()] + '        ' + GOOGLE_SERVICES_CLASSPATH + '\n'
                 + s[deps.end():])
        root_gradle.write_text(s)
        print('android/build.gradle : classpath google-services ajoute')
    else:
        print('android/build.gradle : classpath google-services deja la')

    # App : depandans firebase-messaging + apply plugin an.
    s = app_gradle.read_text()
    changed = False
    if 'com.google.firebase:firebase-messaging' not in s:
        deps = re.search(r'(?m)^dependencies\s*\{\n', s)
        if not deps:
            fail('dependencies block pa jwenn nan android/app/build.gradle')
        insert = ''
        if 'com.google.firebase:firebase-bom' not in s:
            insert += '    ' + FIREBASE_BOM + '\n'
        insert += '    ' + FIREBASE_MESSAGING + '\n'
        s = s[:deps.end()] + insert + s[deps.end():]
        changed = True
        print('android/app/build.gradle : firebase-bom + firebase-messaging ajoute')
    else:
        print('android/app/build.gradle : firebase-messaging deja la')

    # 2.11.1 : depandans BiometricPrompt (figi/anprent).
    if 'androidx.biometric:biometric' not in s:
        deps = re.search(r'(?m)^dependencies\s*\{\n', s)
        if not deps:
            fail('dependencies block pa jwenn nan android/app/build.gradle')
        s = s[:deps.end()] + '    ' + BIOMETRIC_DEP + '\n' + s[deps.end():]
        changed = True
        print('android/app/build.gradle : ' + BIOMETRIC_DEP + ' ajoute')

    # 2.10.0 : depandans Credential Manager / Google ID.
    for dep in CREDENTIALS_DEPS:
        artifact = dep.split("'")[1].rsplit(':', 1)[0]
        if artifact not in s:
            deps = re.search(r'(?m)^dependencies\s*\{\n', s)
            if not deps:
                fail('dependencies block pa jwenn nan android/app/build.gradle')
            s = s[:deps.end()] + '    ' + dep + '\n' + s[deps.end():]
            changed = True
            print('android/app/build.gradle : ' + dep + ' ajoute')

    if 'com.google.gms.google-services' not in s:
        # Menm fòm kondisyonèl ak template Capacitor a : si
        # google-services.json pa la, build la pase san push.
        s = s.rstrip('\n') + (
            '\n\ntry {\n'
            "    def servicesJSON = file('google-services.json')\n"
            '    if (servicesJSON.text) {\n'
            "        apply plugin: 'com.google.gms.google-services'\n"
            '    }\n'
            '} catch(Exception e) {\n'
            '    logger.info("google-services.json not found, '
            'google-services plugin not applied. '
            'Push Notifications won\'t work")\n'
            '}\n')
        changed = True
        print('android/app/build.gradle : apply plugin google-services ajoute')
    else:
        print('android/app/build.gradle : apply plugin google-services deja la')

    if changed:
        app_gradle.write_text(s)
    print('android/build.gradle :')
    print(root_gradle.read_text())
    print('android/app/build.gradle :')
    print(app_gradle.read_text())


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
    for name in ('NeviatalkMessagingService.java', 'NeviatalkChannels.java',
                 'NeviatalkContactsPlugin.java',
                 'NeviatalkScreenSharePlugin.java',
                 'NeviatalkScreenService.java',
                 'NeviatalkGoogleSignInPlugin.java',
                 'NeviatalkLiveService.java',
                 'NeviatalkLiveBackgroundPlugin.java',
                 'NeviatalkBiometricPlugin.java',
                 'NeviatalkUpdaterPlugin.java'):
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
        'android.permission.READ_CONTACTS',
        'android.permission.POST_NOTIFICATIONS',
        'android.permission.USE_FULL_SCREEN_INTENT',
        'android.permission.WAKE_LOCK',
        'android.permission.FOREGROUND_SERVICE',
        'android.permission.FOREGROUND_SERVICE_MEDIA_PROJECTION',
        'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
        'android.permission.USE_BIOMETRIC',
        'android.permission.REQUEST_INSTALL_PACKAGES',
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
    # 2.9.0 : sèvis pataje ekran (MediaProjection, foreground)
    if 'NeviatalkScreenService' not in s:
        screen_service = (
            '        <service\n'
            '            android:name=".NeviatalkScreenService"\n'
            '            android:exported="false"\n'
            '            android:foregroundServiceType="mediaProjection" />\n')
        assert '</application>' in s
        s = s.replace('</application>',
                      screen_service + '    </application>', 1)
    # 2.10.6 : foreground service live ofisyèl an background
    if 'NeviatalkLiveService' not in s:
        live_service = (
            '        <service\n'
            '            android:name=".NeviatalkLiveService"\n'
            '            android:exported="false"\n'
            '            android:foregroundServiceType="mediaPlayback" />\n')
        assert '</application>' in s
        s = s.replace('</application>',
                      live_service + '    </application>', 1)
    # 2.12.0 : FileProvider pou enstale APK aktyalizasyon an
    if 'fileprovider' not in s:
        provider = (
            '        <provider\n'
            '            android:name="androidx.core.content.FileProvider"\n'
            '            android:authorities="com.ricks.whatching.fileprovider"\n'
            '            android:exported="false"\n'
            '            android:grantUriPermissions="true">\n'
            '            <meta-data\n'
            '                android:name="android.support.FILE_PROVIDER_PATHS"\n'
            '                android:resource="@xml/neviatalk_file_paths" />\n'
            '        </provider>\n')
        assert '</application>' in s
        s = s.replace('</application>', provider + '    </application>', 1)
    xml_dir = APP / 'src/main/res/xml'
    xml_dir.mkdir(parents=True, exist_ok=True)
    (xml_dir / 'neviatalk_file_paths.xml').write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<paths>\n'
        '    <external-files-path name="updates" path="Download/" />\n'
        '    <files-path name="internal" path="." />\n'
        '</paths>\n')
    MANIFEST.write_text(s)
    print('AndroidManifest.xml patche :')
    print(s)

    # 4. MainActivity : chanèl + anile notifikasyon apèl yo
    main_activity = PACKAGE_DIR / 'MainActivity.java'
    if not main_activity.exists():
        fail('MainActivity.java pa jwenn')
    java = main_activity.read_text()
    if 'NeviatalkContactsPlugin' not in java:
        if 'super.onCreate(savedInstanceState);' in java:
            java = java.replace(
                'super.onCreate(savedInstanceState);',
                'registerPlugin(NeviatalkContactsPlugin.class);\n'
                '        registerPlugin(NeviatalkScreenSharePlugin.class);\n'
                '        super.onCreate(savedInstanceState);', 1)
            main_activity.write_text(java)
            java = main_activity.read_text()
    if 'NeviatalkScreenSharePlugin' not in java:
        if 'super.onCreate(savedInstanceState);' in java:
            java = java.replace(
                'super.onCreate(savedInstanceState);',
                'registerPlugin(NeviatalkScreenSharePlugin.class);\n'
                '        registerPlugin(NeviatalkGoogleSignInPlugin.class);\n'
                '        super.onCreate(savedInstanceState);', 1)
            main_activity.write_text(java)
            java = main_activity.read_text()
    if 'NeviatalkGoogleSignInPlugin' not in java:
        if 'super.onCreate(savedInstanceState);' in java:
            java = java.replace(
                'super.onCreate(savedInstanceState);',
                'registerPlugin(NeviatalkGoogleSignInPlugin.class);\n'
                '        super.onCreate(savedInstanceState);', 1)
            main_activity.write_text(java)
            java = main_activity.read_text()
    if 'NeviatalkLiveBackgroundPlugin' not in java:
        if 'super.onCreate(savedInstanceState);' in java:
            java = java.replace(
                'super.onCreate(savedInstanceState);',
                'registerPlugin(NeviatalkLiveBackgroundPlugin.class);\n'
                '        super.onCreate(savedInstanceState);', 1)
            main_activity.write_text(java)
            java = main_activity.read_text()
    if 'NeviatalkBiometricPlugin' not in java:
        if 'super.onCreate(savedInstanceState);' in java:
            java = java.replace(
                'super.onCreate(savedInstanceState);',
                'registerPlugin(NeviatalkBiometricPlugin.class);\n'
                '        super.onCreate(savedInstanceState);', 1)
            main_activity.write_text(java)
            java = main_activity.read_text()
    if 'NeviatalkUpdaterPlugin' not in java:
        if 'super.onCreate(savedInstanceState);' in java:
            java = java.replace(
                'super.onCreate(savedInstanceState);',
                'registerPlugin(NeviatalkUpdaterPlugin.class);\n'
                '        super.onCreate(savedInstanceState);', 1)
            main_activity.write_text(java)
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
            '        registerPlugin(NeviatalkContactsPlugin.class);\n'
            '        registerPlugin(NeviatalkScreenSharePlugin.class);\n'
            '        registerPlugin(NeviatalkGoogleSignInPlugin.class);\n'
            '        registerPlugin(NeviatalkLiveBackgroundPlugin.class);\n'
            '        registerPlugin(NeviatalkBiometricPlugin.class);\n'
            '        registerPlugin(NeviatalkUpdaterPlugin.class);\n'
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

    # 5. Gradle : google-services + firebase-messaging
    patch_gradle()


if __name__ == '__main__':
    main()
