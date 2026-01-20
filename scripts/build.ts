/**
 * Bun Build Script for Mantle
 * Bundles the extension for Chrome
 */

import { watch as fsWatch } from 'fs';
import { join, dirname } from 'path';
import { mkdir, copyFile, readdir } from 'fs/promises';

const isWatch = process.argv.includes('--watch');
// import.meta.dir points to /scripts, so go up one level to project root
const rootDir = join(import.meta.dir, '..');
const srcDir = join(rootDir, 'src');
const distDir = join(rootDir, 'dist');

async function ensureDir(dir: string): Promise<void> {
    await mkdir(dir, { recursive: true });
}

async function build(): Promise<void> {
    const startTime = performance.now();
    console.log('🔨 Building Mantle...\n');

    // Ensure dist directories exist
    await ensureDir(join(distDir, 'background'));
    await ensureDir(join(distDir, 'content'));
    await ensureDir(join(distDir, 'popup'));
    await ensureDir(join(distDir, 'icons'));

    // Build background service worker
    console.log('  📦 Building background worker...');
    const bgResult = await Bun.build({
        entrypoints: [join(srcDir, 'background/index.ts')],
        outdir: join(distDir, 'background'),
        target: 'browser',
        minify: !isWatch,
        sourcemap: isWatch ? 'inline' : 'none',
    });

    if (!bgResult.success) {
        console.error('  ❌ Background build failed:');
        bgResult.logs.forEach((log) => console.error('    ', log));
        return;
    }

    // Build content script
    console.log('  📦 Building content script...');
    const contentResult = await Bun.build({
        entrypoints: [join(srcDir, 'content/index.ts')],
        outdir: join(distDir, 'content'),
        target: 'browser',
        minify: !isWatch,
        sourcemap: isWatch ? 'inline' : 'none',
    });

    if (!contentResult.success) {
        console.error('  ❌ Content script build failed:');
        contentResult.logs.forEach((log) => console.error('    ', log));
        return;
    }

    // Build popup React app
    console.log('  📦 Building popup UI...');
    const popupResult = await Bun.build({
        entrypoints: [join(srcDir, 'popup/index.tsx')],
        outdir: join(distDir, 'popup'),
        target: 'browser',
        minify: !isWatch,
        sourcemap: isWatch ? 'inline' : 'none',
    });

    if (!popupResult.success) {
        console.error('  ❌ Popup build failed:');
        popupResult.logs.forEach((log) => console.error('    ', log));
        return;
    }

    // Copy popup HTML and CSS
    console.log('  📄 Copying popup assets...');
    await copyFile(join(srcDir, 'popup/index.html'), join(distDir, 'popup/index.html'));
    await copyFile(join(srcDir, 'popup/styles.css'), join(distDir, 'popup/styles.css'));

    // Copy manifest.json
    console.log('  📄 Copying manifest.json...');
    await copyFile(join(srcDir, 'manifest.json'), join(distDir, 'manifest.json'));

    // Copy icons from src/icons
    console.log('  🎨 Copying icons...');
    await copyIcons();

    // Copy popup assets (logo, etc.)
    await copyPopupAssets();

    const duration = (performance.now() - startTime).toFixed(0);
    console.log(`\n✅ Build complete in ${duration}ms`);
    console.log(`   Output: ${distDir}`);
}

// Copy icons from src/icons
async function copyIcons(): Promise<void> {
    const srcIconsDir = join(srcDir, 'icons');
    const distIconsDir = join(distDir, 'icons');
    const sizes = [16, 48, 128];

    for (const size of sizes) {
        const srcIcon = join(srcIconsDir, `icon${size}.png`);
        const distIcon = join(distIconsDir, `icon${size}.png`);

        const srcFile = Bun.file(srcIcon);
        if (await srcFile.exists()) {
            await copyFile(srcIcon, distIcon);
        } else {
            // Create a minimal valid PNG placeholder if src doesn't exist
            console.log(`  ⚠️  Creating placeholder icon: icon${size}.png`);
            const minimalPng = new Uint8Array([
                0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
                0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
                0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89, 0x00, 0x00, 0x00,
                0x0a, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
                0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49,
                0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
            ]);
            await Bun.write(distIcon, minimalPng);
        }
    }
}

// Copy popup assets folder
async function copyPopupAssets(): Promise<void> {
    const srcAssetsDir = join(srcDir, 'popup/assets');
    const distAssetsDir = join(distDir, 'popup/assets');

    try {
        const files = await readdir(srcAssetsDir);
        await ensureDir(distAssetsDir);

        for (const file of files) {
            await copyFile(join(srcAssetsDir, file), join(distAssetsDir, file));
        }
    } catch {
        // Assets folder doesn't exist, that's OK
    }
}

// Run build
await build();

// Watch mode
if (isWatch) {
    console.log('\n👀 Watching for changes...\n');

    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

    fsWatch(srcDir, { recursive: true }, (_event, filename) => {
        if (!filename) return;

        // Skip non-source files
        if (!filename.endsWith('.ts') && !filename.endsWith('.tsx') && !filename.endsWith('.json') && !filename.endsWith('.css')) return;

        // Debounce rebuilds
        if (debounceTimer) clearTimeout(debounceTimer);

        debounceTimer = setTimeout(async () => {
            console.log(`\n📝 Changed: ${filename}`);
            await build();
        }, 100);
    });
}
