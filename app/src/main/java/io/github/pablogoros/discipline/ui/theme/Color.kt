package io.github.pablogoros.discipline.ui.theme

import androidx.compose.material3.ColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.res.colorResource
import io.github.pablogoros.discipline.R

@Composable
internal fun disciplineColorScheme(): ColorScheme {
    val warmWhite = colorResource(R.color.discipline_background)
    val white = colorResource(R.color.discipline_surface)
    val ink = colorResource(R.color.discipline_ink)
    val secondaryInk = colorResource(R.color.discipline_secondary_ink)
    val subtleSurface = colorResource(R.color.discipline_subtle_surface)
    val selectedSurface = colorResource(R.color.discipline_selected_surface)
    val border = colorResource(R.color.discipline_border)
    val red = colorResource(R.color.discipline_red)
    val softRed = colorResource(R.color.discipline_soft_red)
    val errorRed = colorResource(R.color.discipline_error)

    return lightColorScheme(
        primary = red,
        onPrimary = white,
        primaryContainer = softRed,
        onPrimaryContainer = red,
        secondary = secondaryInk,
        onSecondary = white,
        secondaryContainer = selectedSurface,
        onSecondaryContainer = ink,
        tertiary = red,
        onTertiary = white,
        tertiaryContainer = softRed,
        onTertiaryContainer = red,
        background = warmWhite,
        onBackground = ink,
        surface = white,
        onSurface = ink,
        onSurfaceVariant = secondaryInk,
        surfaceVariant = subtleSurface,
        surfaceDim = selectedSurface,
        surfaceBright = white,
        surfaceContainerLowest = white,
        surfaceContainerLow = warmWhite,
        surfaceContainer = subtleSurface,
        surfaceContainerHigh = selectedSurface,
        surfaceContainerHighest = selectedSurface,
        outline = secondaryInk,
        outlineVariant = border,
        inverseSurface = ink,
        inverseOnSurface = warmWhite,
        inversePrimary = softRed,
        surfaceTint = red,
        error = errorRed,
        onError = white,
        errorContainer = softRed,
        onErrorContainer = errorRed,
    )
}
