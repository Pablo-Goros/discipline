package io.github.pablogoros.discipline.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.ExperimentalTextApi
import androidx.compose.ui.text.PlatformTextStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.sp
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

private val LineHeight = LineHeightStyle(
    alignment = LineHeightStyle.Alignment.Center,
    trim = LineHeightStyle.Trim.None,
)

private fun typeStyle(
    fontSize: TextUnit,
    lineHeight: TextUnit,
    fontFamily: FontFamily = InstrumentSans,
    fontWeight: FontWeight = FontWeight.Normal,
    letterSpacing: TextUnit = 0.sp,
) = TextStyle(
    fontSize = fontSize,
    lineHeight = lineHeight,
    fontFamily = fontFamily,
    fontWeight = fontWeight,
    letterSpacing = letterSpacing,
    lineHeightStyle = LineHeight,
    platformStyle = PlatformTextStyle(includeFontPadding = false),
)

internal val DisciplineTypography = Typography(
    displayLarge = typeStyle(57.sp, 64.sp, fontFamily = InstrumentSerif, letterSpacing = (-0.2).sp),
    displayMedium = typeStyle(45.sp, 52.sp, fontFamily = InstrumentSerif),
    displaySmall = typeStyle(36.sp, 44.sp, fontFamily = InstrumentSerif),
    headlineLarge = typeStyle(32.sp, 40.sp, fontFamily = InstrumentSerif),
    headlineMedium = typeStyle(28.sp, 36.sp, fontFamily = InstrumentSerif),
    headlineSmall = typeStyle(24.sp, 32.sp, fontFamily = InstrumentSerif),
    titleLarge = typeStyle(22.sp, 28.sp),
    titleMedium = typeStyle(16.sp, 24.sp, fontWeight = FontWeight.Medium, letterSpacing = 0.2.sp),
    titleSmall = typeStyle(14.sp, 20.sp, fontWeight = FontWeight.Medium, letterSpacing = 0.1.sp),
    bodyLarge = typeStyle(16.sp, 24.sp, letterSpacing = 0.5.sp),
    bodyMedium = typeStyle(14.sp, 20.sp, letterSpacing = 0.2.sp),
    bodySmall = typeStyle(12.sp, 16.sp, letterSpacing = 0.4.sp),
    labelLarge = typeStyle(14.sp, 20.sp, fontWeight = FontWeight.Medium, letterSpacing = 0.1.sp),
    labelMedium = typeStyle(12.sp, 16.sp, fontWeight = FontWeight.Medium, letterSpacing = 0.5.sp),
    labelSmall = typeStyle(11.sp, 16.sp, fontWeight = FontWeight.Medium, letterSpacing = 0.5.sp),
)
