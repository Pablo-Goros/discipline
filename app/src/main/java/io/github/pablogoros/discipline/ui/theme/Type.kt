package io.github.pablogoros.discipline.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.ExperimentalTextApi
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import io.github.pablogoros.discipline.R

private val InstrumentSerif = FontFamily(Font(R.font.instrument_serif))

@OptIn(ExperimentalTextApi::class)
private val InstrumentSans = FontFamily(
    Font(
        R.font.instrument_sans,
        weight = FontWeight.Normal,
        variationSettings = FontVariation.Settings(FontVariation.weight(400)),
    ),
    Font(
        R.font.instrument_sans,
        weight = FontWeight.Medium,
        variationSettings = FontVariation.Settings(FontVariation.weight(500)),
    ),
)

private val DefaultTypography = Typography()

internal val DisciplineTypography = Typography(
    displayLarge = DefaultTypography.displayLarge.copy(fontFamily = InstrumentSerif),
    displayMedium = DefaultTypography.displayMedium.copy(fontFamily = InstrumentSerif),
    displaySmall = DefaultTypography.displaySmall.copy(fontFamily = InstrumentSerif),
    headlineLarge = DefaultTypography.headlineLarge.copy(fontFamily = InstrumentSerif),
    headlineMedium = DefaultTypography.headlineMedium.copy(fontFamily = InstrumentSerif),
    headlineSmall = DefaultTypography.headlineSmall.copy(fontFamily = InstrumentSerif),
    titleLarge = DefaultTypography.titleLarge.copy(fontFamily = InstrumentSans),
    titleMedium = DefaultTypography.titleMedium.copy(fontFamily = InstrumentSans),
    titleSmall = DefaultTypography.titleSmall.copy(fontFamily = InstrumentSans),
    bodyLarge = DefaultTypography.bodyLarge.copy(fontFamily = InstrumentSans),
    bodyMedium = DefaultTypography.bodyMedium.copy(fontFamily = InstrumentSans),
    bodySmall = DefaultTypography.bodySmall.copy(fontFamily = InstrumentSans),
    labelLarge = DefaultTypography.labelLarge.copy(fontFamily = InstrumentSans),
    labelMedium = DefaultTypography.labelMedium.copy(fontFamily = InstrumentSans),
    labelSmall = DefaultTypography.labelSmall.copy(fontFamily = InstrumentSans),
)
