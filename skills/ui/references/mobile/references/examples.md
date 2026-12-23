# Mobile code patterns

Small, correct building blocks. Adapt names and tokens; keep the behavior.

## SwiftUI

### Sticky bottom CTA that never covers content
```swift
struct AmountFormView: View {
    @State private var amount = ""
    @State private var isSaving = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text("Amount").font(.headline)
                TextField("1,290", text: $amount)
                    .keyboardType(.decimalPad)
                    .textFieldStyle(.roundedBorder)
            }
            .padding(16)
        }
        // safeAreaInset reserves space, so the last field scrolls above the bar
        .safeAreaInset(edge: .bottom) {
            Button {
                isSaving = true
            } label: {
                if isSaving { ProgressView() } else { Text("Continue").frame(maxWidth: .infinity) }
            }
            .buttonStyle(.borderedProminent)
            .controlSize(.large)
            .disabled(isSaving)
            .padding(16)
            .background(.bar)
        }
        // On a confirmed save (not on tap), trigger haptics:
        // .sensoryFeedback(.success, trigger: savedRecordID)
    }
}
```

### Sheet for a short sub-task
```swift
.sheet(isPresented: $showFilters) {
    FiltersView()
        .presentationDetents([.medium, .large])
        .presentationDragIndicator(.visible)
}
```

### Text that scales
Use text styles (`.font(.body)`, `.headline`) instead of fixed point sizes so Dynamic Type works. Let rows grow: no fixed `.frame(height:)` around text.

## Jetpack Compose

### Edge-to-edge + bottom bar + content padding
```kotlin
// Activity.onCreate
enableEdgeToEdge()

Scaffold(
    bottomBar = {
        Surface(tonalElevation = 3.dp) {
            Button(
                onClick = onContinue,
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .padding(16.dp)
                    .heightIn(min = 56.dp)
            ) { Text("Continue") }
        }
    }
) { innerPadding ->
    LazyColumn(contentPadding = innerPadding) { /* rows */ }
}
```

### Adaptive navigation (bar → rail by window size)
```kotlin
NavigationSuiteScaffold(
    navigationSuiteItems = {
        destinations.forEach { dest ->
            item(
                icon = { Icon(dest.icon, contentDescription = null) },
                label = { Text(dest.label) },
                selected = dest == current,
                onClick = { current = dest }
            )
        }
    }
) { /* screen content */ }
```

### Bottom sheet
```kotlin
if (showSheet) {
    ModalBottomSheet(
        onDismissRequest = { showSheet = false },
        sheetState = rememberModalBottomSheetState()
    ) { FiltersContent() }
}
```

### Keyboard-safe form
Add `Modifier.imePadding()` to the scrolling container so the focused field and submit stay above the keyboard.

## Flutter

### Sticky bottom action that respects safe areas
```dart
Scaffold(
  body: ListView(padding: const EdgeInsets.all(16), children: fields),
  // The bottomNavigationBar slot reserves its height, so content is never covered
  bottomNavigationBar: SafeArea(
    minimum: const EdgeInsets.fromLTRB(16, 12, 16, 12),
    child: FilledButton(
      onPressed: saving ? null : onContinue,
      style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(56)),
      child: saving
          ? const SizedBox.square(dimension: 20, child: CircularProgressIndicator(strokeWidth: 2))
          : const Text('Continue'),
    ),
  ),
);
```

### Adaptive navigation by width
```dart
LayoutBuilder(builder: (context, c) {
  if (c.maxWidth < 600) {
    return Scaffold(
      body: pages[index],
      bottomNavigationBar: NavigationBar(
        selectedIndex: index,
        onDestinationSelected: onSelect,
        destinations: [for (final d in dests) NavigationDestination(icon: Icon(d.icon), label: d.label)],
      ),
    );
  }
  return Scaffold(
    body: Row(children: [
      NavigationRail(
        selectedIndex: index,
        onDestinationSelected: onSelect,
        labelType: NavigationRailLabelType.all,
        destinations: [for (final d in dests) NavigationRailDestination(icon: Icon(d.icon), label: Text(d.label))],
      ),
      const VerticalDivider(width: 1),
      Expanded(child: pages[index]),
    ]),
  );
});
```

### Bottom sheet
```dart
showModalBottomSheet(
  context: context,
  isScrollControlled: true,
  showDragHandle: true,
  useSafeArea: true,
  builder: (_) => const FiltersSheet(),
);
```

Theme: `ColorScheme.fromSeed(seedColor: brand)` gives Material roles; still run `uicolor.py check` on the pairs you actually use. Never wrap text in fixed-height boxes; the user's text scale must be able to grow rows.

## React Native

### Sticky action with safe area and keyboard
```tsx
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, ActivityIndicator, StyleSheet } from "react-native";
// t = your token object (generated from tokens.css or the DTCG export)
import { SafeAreaView } from "react-native-safe-area-context";

<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
  <ScrollView contentContainerStyle={{ padding: 16 }}>{fields}</ScrollView>
  <SafeAreaView edges={["bottom"]} style={styles.bar}>
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: saving, busy: saving }}
      disabled={saving}
      onPress={onContinue}
      hitSlop={8}
      style={({ pressed }) => [styles.primary, { backgroundColor: pressed ? t.accentHover : t.accent }]}
    >
      {saving ? <ActivityIndicator color={t.onAccent} /> : <Text style={styles.primaryLabel}>Continue</Text>}
    </Pressable>
  </SafeAreaView>
</KeyboardAvoidingView>

const styles = StyleSheet.create({
  bar: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderColor: t.border, backgroundColor: t.surface },
  primary: { minHeight: 56, borderRadius: 999, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  primaryLabel: { color: t.onAccent, fontSize: 17, fontWeight: "600" },
});
```

### Inputs
```tsx
<Text>Mobile number</Text>
<TextInput
  accessibilityLabel="Mobile number"
  keyboardType="phone-pad"
  textContentType="telephoneNumber"
  autoComplete="tel"
  placeholder="0812345678"
  style={{ minHeight: 48, fontSize: 16 }}
/>
```
Keep `allowFontScaling` on; don't cap `maxFontSizeMultiplier` below 2 for body text.

## PWA / mobile web (HTML + CSS)

### Viewport and safe areas
```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#F4F5F3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#121614" media="(prefers-color-scheme: dark)">
```

### Sticky CTA with reserved space
```css
.screen { min-height: 100dvh; display: flex; flex-direction: column; }
.screen > main { flex: 1; overflow-y: auto; padding-bottom: 16px; }
.cta-bar {
  position: sticky; bottom: 0;
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  background: var(--surface); border-top: 1px solid var(--border);
}
.cta-bar button { width: 100%; min-height: 56px; border-radius: var(--radius-full); }
input, select, textarea { font-size: 16px; } /* prevents iOS focus zoom */
button, a { touch-action: manipulation; }
```

### Stepper with accessible names
```html
<div role="group" aria-labelledby="qty-label">
  <span id="qty-label">Quantity</span>
  <button type="button" aria-label="Decrease by 1">−</button>
  <output aria-live="polite">3</output>
  <button type="button" aria-label="Increase by 1">+</button>
</div>
```

## Bad → good

| Bad | Good |
|---|---|
| Card with shadow per list row | One surface, rows with dividers |
| Icon-only bottom nav | Icon + label for every destination |
| `height: 100vh` hero on phone | Content-sized sections, `dvh` only for true full-screen |
| Spinner in center of empty screen | Skeleton shaped like the list |
| Swipe-to-delete only | Swipe + "…" menu with Delete + Undo snackbar |
| Fixed 48px row with Thai two-line title clipped | `min-height` 48, height grows with text |
