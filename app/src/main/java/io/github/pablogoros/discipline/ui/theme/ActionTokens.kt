package io.github.pablogoros.discipline.ui.theme

import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp

internal object ActionTokens {
    val minimumSize = 48.dp
    val outlineWidth = 1.dp
    val contentPadding = PaddingValues(
        horizontal = DisciplineSpacing.medium,
        vertical = DisciplineSpacing.small,
    )

    val shape
        @Composable get() = MaterialTheme.shapes.small

    val labelStyle
        @Composable get() = MaterialTheme.typography.labelLarge
}
