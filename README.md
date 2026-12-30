# Discipline

Discipline is a personal Android strength-training log. The first release will support workout scheduling, live set logging, exercise history, and manual backups, with private APK installation.

## Android development

Open the repository in Android Studio with Android SDK Platform 36 installed and Gradle using JDK 17 or 21. Set `ANDROID_HOME` to your SDK directory for command-line builds.

```sh
./gradlew :app:assembleDebug
./gradlew :app:installDebug
./gradlew :app:testDebugUnitTest :app:lintDebug
```

Launch **Discipline** on the connected device or emulator and choose a component in the gallery. The gallery uses in-app routes. `components` lists the previews, `components/actions` opens the workout action variants, and `components/fields` compares two labeled field designs. The catalog and component detail screens also have Android Studio Compose previews.

- `app/src/main/java/io/github/pablogoros/discipline/ui/theme` holds the shared Material 3 theme and layout values.
- `ui/preview` holds the gallery. To add a preview, register its sample and route in `ComponentGallery.kt`. Shared controls live alongside it in `ui/components`.
- `app/src/main/res` holds the logo, bundled fonts, and app strings. Font licenses ship in `app/src/main/assets/licenses`.

The base application ID is `io.github.pablogoros.discipline`. Debug builds use the `.debug` suffix. The development minimum is Android 8.0 (API 26), pending confirmation against the target phone.

### Design tokens

- Edit `res/values/colors.xml` for palette values. `ui/theme/Color.kt` maps them to roles such as primary, surface, and error.
- Edit `ui/theme/Type.kt` for font families, weights, sizes, line heights, and letter spacing. Size and line height use `sp` to follow Android's text settings.
- Edit `ui/theme/DisciplineTheme.kt` for shared spacing and corner radii. `ui/theme/ActionTokens.kt` sets the action outline, padding, and minimum touch target, and selects the shared button label and shape.

## Project docs

- [Project plan](docs/project.md)
- [Architecture](docs/architecture.md)
- [Decision map](docs/decision-map.md)
- [Branding](docs/branding.md)
- [First-release spec](docs/specs/android-strength-log/spec.md)
- [Implementation tickets](docs/specs/android-strength-log/tickets/README.md)
