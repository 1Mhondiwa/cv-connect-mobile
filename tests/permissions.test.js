import { execFileSync } from 'child_process';

// Video calls need the camera and microphone on both phones. Several plugins
// write these settings, and one can quietly undo another, so this reads the result.
it('asks for the camera and microphone', () => {
  const output = execFileSync('npx', ['expo', 'config', '--type', 'introspect', '--json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const { ios, android } = JSON.parse(output)._internal.modResults;
  const granted = android.manifest.manifest['uses-permission']
    .filter(({ $ }) => $['tools:node'] !== 'remove')
    .map(({ $ }) => $['android:name']);

  expect(granted).toEqual(expect.arrayContaining(['android.permission.CAMERA', 'android.permission.RECORD_AUDIO']));
  expect(ios.infoPlist).toMatchObject({
    NSCameraUsageDescription: expect.stringContaining('video interviews'),
    NSMicrophoneUsageDescription: expect.stringContaining('video interviews'),
  });
});
